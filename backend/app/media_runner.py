import asyncio
import json
import os
from pathlib import Path
import signal
import subprocess
import sys
from typing import Any, Awaitable, Callable


class WorkerError(RuntimeError):
    def __init__(self, code: str, message: str) -> None:
        super().__init__(message)
        self.code = code
        self.message = message


def _parse_worker_line(line: bytes) -> dict[str, Any] | None:
    text = line.decode(errors="ignore").strip()
    if not text or not text.startswith("{"):
        return None
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        return None


def _worker_env(pydeps_dir: Path) -> dict[str, str]:
    env = os.environ.copy()
    existing = env.get("PYTHONPATH", "")
    parts = [str(pydeps_dir)] if pydeps_dir.exists() else []
    if existing:
        parts.append(existing)
    if parts:
        env["PYTHONPATH"] = os.pathsep.join(parts)
    return env


async def kill_process_tree(proc: asyncio.subprocess.Process) -> None:
    if proc.returncode is not None:
        return
    if os.name == "nt":
        subprocess.run(
            ["taskkill", "/F", "/T", "/PID", str(proc.pid)],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
    else:
        try:
            os.killpg(proc.pid, signal.SIGTERM)
            await asyncio.sleep(1.0)
            if proc.returncode is None:
                os.killpg(proc.pid, signal.SIGKILL)
        except ProcessLookupError:
            pass


async def run_worker(
    payload: dict[str, Any],
    pydeps_dir: Path,
    on_event: Callable[[dict[str, Any]], Awaitable[None]] | None = None,
    register_proc: Callable[[asyncio.subprocess.Process | None], None] | None = None,
) -> dict[str, Any]:
    kwargs: dict[str, Any] = (
        {"creationflags": subprocess.CREATE_NEW_PROCESS_GROUP}
        if os.name == "nt"
        else {"start_new_session": True}
    )
    proc = await asyncio.create_subprocess_exec(
        sys.executable, "-m", "app.worker",
        stdin=asyncio.subprocess.PIPE,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
        env=_worker_env(pydeps_dir),
        limit=1024 * 1024,
        **kwargs,
    )
    if register_proc:
        register_proc(proc)
    assert proc.stdin and proc.stdout
    proc.stdin.write(json.dumps(payload).encode())
    await proc.stdin.drain()
    proc.stdin.close()

    result: dict[str, Any] | None = None
    error: dict[str, Any] | None = None
    try:
        while True:
            line = await proc.stdout.readline()
            if not line:
                break
            msg = _parse_worker_line(line)
            if msg is None:
                continue
            if msg["type"] == "result":
                result = msg["data"]
            elif msg["type"] == "error":
                error = msg
            elif on_event:
                await on_event(msg)
        await proc.wait()
        stderr_tail = (await proc.stderr.read()).decode(errors="ignore").strip()[-300:] if proc.stderr else ""
    finally:
        if register_proc:
            register_proc(None)

    if error:
        raise WorkerError(error["code"], error["message"])
    if result is None:
        raise WorkerError("EXTRACTION_FAILED", stderr_tail or "Worker exited without result.")
    return result
