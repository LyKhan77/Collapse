import asyncio
import os
from pathlib import Path
import shutil
import subprocess
import sys
import time
from typing import Any
import httpx

from app.config import Settings
from app.db import Database


class UpdateInProgressError(RuntimeError):
    pass


class EngineService:
    PYPI_URL = "https://pypi.org/pypi/yt-dlp/json"

    def __init__(self, settings: Settings, db: Database) -> None:
        self.settings = settings
        self.db = db
        self._update_lock = asyncio.Lock()

    def installed_version(self) -> str:
        env = os.environ.copy()
        if self.settings.pydeps_dir.exists():
            env["PYTHONPATH"] = str(self.settings.pydeps_dir) + (
                os.pathsep + env["PYTHONPATH"] if env.get("PYTHONPATH") else ""
            )
        out = subprocess.check_output(
            [sys.executable, "-c", "import yt_dlp; print(yt_dlp.version.__version__)"],
            env=env,
            text=True,
        )
        return out.strip()

    async def _fetch_pypi_latest(self) -> str:
        async with httpx.AsyncClient(timeout=5.0) as client:
            r = await client.get(self.PYPI_URL)
            r.raise_for_status()
            return str(r.json()["info"]["version"])

    async def check_update(self) -> dict[str, Any]:
        if self.settings.check_updates:
            try:
                latest = await self._fetch_pypi_latest()
                self.db.set_setting("ytdlp_latest", latest)
                self.db.set_setting("ytdlp_checked_at", str(int(time.time())))
            except Exception:
                pass
        return self.status()

    def status(self) -> dict[str, Any]:
        installed = self.installed_version()
        latest = self.db.get_setting("ytdlp_latest")
        checked = self.db.get_setting("ytdlp_checked_at")
        stats = self.db.get_engine_stats_7d()
        degraded = stats["consecutive_failures"] >= 2
        return {
            "installed_version": installed,
            "latest_version": latest,
            "update_available": bool(latest and latest != installed),
            "last_checked_at": int(checked) if checked else None,
            "engine_status": "degraded" if degraded else "healthy",
            "consecutive_failures": stats["consecutive_failures"],
            "last_success_at": stats["last_success_at"],
            "stats_7d": {"total": stats["total"], "succeeded": stats["succeeded"], "failed": stats["failed"]},
            "overlay_active": self.settings.pydeps_dir.exists(),
            "self_update_enabled": self.settings.enable_self_update,
        }

    async def apply_update(self) -> dict[str, Any]:
        if self._update_lock.locked():
            raise UpdateInProgressError("An update is already running.")
        async with self._update_lock:
            staging = Path(f"{self.settings.pydeps_dir}.staging")
            backup = Path(f"{self.settings.pydeps_dir}.old")
            shutil.rmtree(staging, ignore_errors=True)
            shutil.rmtree(backup, ignore_errors=True)
            proc = await asyncio.create_subprocess_exec(
                sys.executable, "-m", "pip", "install", "--no-cache-dir",
                "--upgrade", "--target", str(staging), "yt-dlp",
                stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.PIPE,
            )
            _, err = await proc.communicate()
            if proc.returncode != 0:
                shutil.rmtree(staging, ignore_errors=True)
                raise RuntimeError(err.decode(errors="ignore")[-400:] or "pip install failed")
            if self.settings.pydeps_dir.exists():
                self.settings.pydeps_dir.rename(backup)
            staging.rename(self.settings.pydeps_dir)
            shutil.rmtree(backup, ignore_errors=True)
            return await self.check_update()

    async def rollback(self) -> dict[str, Any]:
        if self._update_lock.locked():
            raise UpdateInProgressError("An update is currently running.")
        async with self._update_lock:
            shutil.rmtree(self.settings.pydeps_dir, ignore_errors=True)
            return self.status()
