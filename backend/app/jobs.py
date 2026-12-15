import asyncio
import json
from pathlib import Path
import time
from typing import Any, AsyncIterator
import uuid

from app.config import Settings
from app.db import Database
from app.media_runner import WorkerError, kill_process_tree, run_worker
from app.security import sanitize_filename


MIME_MAP = {
    "mp4": "video/mp4",
    "mkv": "video/x-matroska",
    "webm": "video/webm",
    "mp3": "audio/mpeg",
    "m4a": "audio/mp4",
    "opus": "audio/opus",
    "flac": "audio/flac",
    "wav": "audio/wav",
}


class EventBus:
    def __init__(self) -> None:
        self._subs: set[asyncio.Queue[str]] = set()

    async def publish(self, event: str, data: Any) -> None:
        msg = f"event: {event}\ndata: {json.dumps(data)}\n\n"
        for q in list(self._subs):
            q.put_nowait(msg)

    async def subscribe(self) -> AsyncIterator[str]:
        q: asyncio.Queue[str] = asyncio.Queue()
        self._subs.add(q)
        try:
            while True:
                try:
                    yield await asyncio.wait_for(q.get(), timeout=15.0)
                except asyncio.TimeoutError:
                    yield ": keepalive\n\n"
        finally:
            self._subs.discard(q)


class JobManager:
    def __init__(self, settings: Settings, db: Database) -> None:
        self.settings = settings
        self.db = db
        self.bus = EventBus()
        self._sem = asyncio.Semaphore(settings.max_jobs)
        self._tasks: dict[str, asyncio.Task[None]] = {}
        self._procs: dict[str, asyncio.subprocess.Process] = {}

    def ttl_hours(self) -> int:
        val = self.db.get_setting("ttl_hours")
        return int(val) if val else self.settings.ttl_hours

    def storage_usage_bytes(self) -> int:
        if not self.settings.files_dir.exists():
            return 0
        return sum(p.stat().st_size for p in self.settings.files_dir.iterdir() if p.is_file())

    def storage_summary(self) -> dict[str, Any]:
        return {
            "used_bytes": self.storage_usage_bytes(),
            "quota_bytes": int(self.settings.max_storage_gb * 1024 * 1024 * 1024),
            "ttl_hours": self.ttl_hours(),
        }

    async def enqueue(self, req: dict[str, Any], title: str, site: str) -> dict[str, Any]:
        job_id = uuid.uuid4().hex
        now = int(time.time())
        job = self.db.create_job({
            "id": job_id,
            "url": req["url"],
            "site": site,
            "title": title,
            "mode": req["mode"],
            "format": req["format"],
            "quality": req["quality"],
            "trim_start": req.get("trim_start"),
            "trim_end": req.get("trim_end"),
            "embed_metadata": 1 if req.get("embed_metadata", True) else 0,
            "status": "queued",
            "created_at": now,
        })
        await self.bus.publish("job.updated", job)
        self._tasks[job_id] = asyncio.create_task(self._run(job_id))
        return job

    async def retry(self, job_id: str) -> dict[str, Any] | None:
        job = self.db.get_job(job_id)
        if not job or job["status"] not in {"failed", "cancelled"}:
            return None
        updated = self.db.update_job(
            job_id,
            status="queued", progress=0.0, speed=None, eta=None,
            error_code=None, error_message=None, completed_at=None,
        )
        await self.bus.publish("job.updated", updated)
        self._tasks[job_id] = asyncio.create_task(self._run(job_id))
        return updated

    async def cancel_or_delete(self, job_id: str) -> bool:
        job = self.db.get_job(job_id)
        if not job:
            return False
        if proc := self._procs.get(job_id):
            await kill_process_tree(proc)
        if task := self._tasks.get(job_id):
            task.cancel()
        if job.get("file_path"):
            Path(job["file_path"]).unlink(missing_ok=True)
        self.db.delete_job(job_id)
        await self.bus.publish("job.deleted", {"id": job_id})
        await self.bus.publish("storage.updated", self.storage_summary())
        return True

    async def _run(self, job_id: str) -> None:
        async with self._sem:
            job = self.db.get_job(job_id)
            if not job:
                return
            await self.run_janitor_once()
            if self.storage_usage_bytes() >= self.storage_summary()["quota_bytes"]:
                updated = self.db.update_job(
                    job_id, status="failed", error_code="STORAGE_FULL",
                    error_message="Storage quota is full. Purge cache or raise MAX_STORAGE_GB.",
                    completed_at=int(time.time()),
                )
                await self.bus.publish("job.updated", updated)
                return

            async def on_ev(ev: dict[str, Any]) -> None:
                if ev["type"] == "stage":
                    u = self.db.update_job(job_id, status=ev["stage"])
                    await self.bus.publish("job.updated", u)
                elif ev["type"] == "progress":
                    u = self.db.update_job(job_id, progress=ev["progress"], speed=ev.get("speed"), eta=ev.get("eta"))
                    await self.bus.publish("job.updated", u)

            def reg(proc: asyncio.subprocess.Process | None) -> None:
                if proc is None:
                    self._procs.pop(job_id, None)
                else:
                    self._procs[job_id] = proc

            try:
                res = await run_worker({
                    "action": "download",
                    "job_id": job_id,
                    "url": job["url"],
                    "mode": job["mode"],
                    "format": job["format"],
                    "quality": job["quality"],
                    "trim_start": job["trim_start"],
                    "trim_end": job["trim_end"],
                    "embed_metadata": bool(job["embed_metadata"]),
                    "output_dir": str(self.settings.files_dir),
                    "cookies_file": str(self.settings.cookies_file),
                }, self.settings.pydeps_dir, on_event=on_ev, register_proc=reg)
                now = int(time.time())
                trim = (job["trim_start"], job["trim_end"]) if job["trim_start"] is not None else None
                fname = sanitize_filename(job["title"], job["quality"], res["ext"], trim=trim)
                u = self.db.update_job(
                    job_id,
                    status="ready",
                    progress=100.0,
                    speed=None,
                    eta=0,
                    file_path=res["file_path"],
                    file_name=fname,
                    file_size=res["file_size"],
                    mime_type=MIME_MAP.get(res["ext"], "application/octet-stream"),
                    completed_at=now,
                    expires_at=now + self.ttl_hours() * 3600,
                )
                await self.bus.publish("job.updated", u)
                await self.bus.publish("storage.updated", self.storage_summary())
            except asyncio.CancelledError:
                pass
            except WorkerError as exc:
                u = self.db.update_job(
                    job_id, status="failed", error_code=exc.code,
                    error_message=exc.message, completed_at=int(time.time()),
                )
                await self.bus.publish("job.updated", u)
            except Exception as exc:
                u = self.db.update_job(
                    job_id, status="failed", error_code="INTERNAL_ERROR",
                    error_message=str(exc)[:300] or "Unexpected worker failure.",
                    completed_at=int(time.time()),
                )
                await self.bus.publish("job.updated", u)

    async def run_janitor_once(self, now: int | None = None) -> int:
        now = now or int(time.time())
        removed = 0
        for row in self.db.list_expired_ready(now):
            if row.get("file_path"):
                Path(row["file_path"]).unlink(missing_ok=True)
            self.db.delete_job(row["id"])
            await self.bus.publish("job.deleted", {"id": row["id"]})
            removed += 1

        quota = self.storage_summary()["quota_bytes"]
        if self.storage_usage_bytes() > quota:
            for row in self.db.list_ready_oldest_first():
                if self.storage_usage_bytes() <= quota:
                    break
                if row.get("file_path"):
                    Path(row["file_path"]).unlink(missing_ok=True)
                self.db.delete_job(row["id"])
                await self.bus.publish("job.deleted", {"id": row["id"]})
                removed += 1
        return removed

    async def purge_cache(self) -> int:
        before = self.storage_usage_bytes()
        for row in self.db.delete_completed_jobs():
            if row.get("file_path"):
                Path(row["file_path"]).unlink(missing_ok=True)
            await self.bus.publish("job.deleted", {"id": row["id"]})
        await self.bus.publish("storage.updated", self.storage_summary())
        return max(0, before - self.storage_usage_bytes())

    async def shutdown(self) -> None:
        for proc in list(self._procs.values()):
            await kill_process_tree(proc)
        for task in list(self._tasks.values()):
            task.cancel()
