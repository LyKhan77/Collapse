from pathlib import Path
import sqlite3
import threading
import time
from typing import Any


SCHEMA = """
CREATE TABLE IF NOT EXISTS jobs (
  id TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  site TEXT NOT NULL,
  title TEXT NOT NULL,
  mode TEXT NOT NULL,
  format TEXT NOT NULL,
  quality TEXT NOT NULL,
  trim_start REAL,
  trim_end REAL,
  embed_metadata INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL,
  progress REAL NOT NULL DEFAULT 0,
  speed TEXT,
  eta INTEGER,
  file_path TEXT,
  file_name TEXT,
  file_size INTEGER,
  mime_type TEXT,
  error_code TEXT,
  error_message TEXT,
  created_at INTEGER NOT NULL,
  completed_at INTEGER,
  expires_at INTEGER
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
"""


class Database:
    def __init__(self, path: Path) -> None:
        self.path = path
        self._lock = threading.RLock()

    def _conn(self) -> sqlite3.Connection:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        c = sqlite3.connect(self.path, check_same_thread=False)
        c.row_factory = sqlite3.Row
        c.execute("PRAGMA journal_mode=WAL")
        c.execute("PRAGMA foreign_keys=ON")
        return c

    def init(self) -> None:
        with self._lock, self._conn() as c:
            c.executescript(SCHEMA)

    def create_job(self, job: dict[str, Any]) -> dict[str, Any]:
        cols = [
            "id", "url", "site", "title", "mode", "format", "quality",
            "trim_start", "trim_end", "embed_metadata", "status", "progress",
            "speed", "eta", "file_path", "file_name", "file_size", "mime_type",
            "error_code", "error_message", "created_at", "completed_at", "expires_at",
        ]
        vals = [job.get(k, 0 if k == "progress" else (1 if k == "embed_metadata" else None)) for k in cols]
        placeholders = ",".join("?" for _ in cols)
        with self._lock, self._conn() as c:
            c.execute(f"INSERT INTO jobs ({','.join(cols)}) VALUES ({placeholders})", vals)
        return self.get_job(job["id"])  # type: ignore[return-value]

    def update_job(self, job_id: str, **fields: Any) -> dict[str, Any] | None:
        if not fields:
            return self.get_job(job_id)
        sets = ", ".join(f"{k} = ?" for k in fields)
        with self._lock, self._conn() as c:
            c.execute(f"UPDATE jobs SET {sets} WHERE id = ?", [*fields.values(), job_id])
        return self.get_job(job_id)

    def get_job(self, job_id: str) -> dict[str, Any] | None:
        with self._lock, self._conn() as c:
            row = c.execute("SELECT * FROM jobs WHERE id = ?", (job_id,)).fetchone()
            return dict(row) if row else None

    def list_jobs(self) -> list[dict[str, Any]]:
        with self._lock, self._conn() as c:
            rows = c.execute("SELECT * FROM jobs ORDER BY created_at DESC").fetchall()
            return [dict(r) for r in rows]

    def delete_job(self, job_id: str) -> bool:
        with self._lock, self._conn() as c:
            cur = c.execute("DELETE FROM jobs WHERE id = ?", (job_id,))
            return cur.rowcount > 0

    def delete_completed_jobs(self) -> list[dict[str, Any]]:
        with self._lock, self._conn() as c:
            rows = c.execute(
                "SELECT * FROM jobs WHERE status IN ('ready','failed','cancelled')"
            ).fetchall()
            c.execute("DELETE FROM jobs WHERE status IN ('ready','failed','cancelled')")
            return [dict(r) for r in rows]

    def mark_interrupted_jobs(self) -> int:
        with self._lock, self._conn() as c:
            cur = c.execute(
                """UPDATE jobs SET status='failed', error_code='INTERRUPTED',
                   error_message='Server restarted while job was active. Retry to run again.',
                   completed_at=?
                   WHERE status IN ('queued','downloading','encoding')""",
                (int(time.time()),),
            )
            return cur.rowcount

    def list_expired_ready(self, now: int) -> list[dict[str, Any]]:
        with self._lock, self._conn() as c:
            rows = c.execute(
                "SELECT * FROM jobs WHERE status='ready' AND expires_at IS NOT NULL AND expires_at <= ?",
                (now,),
            ).fetchall()
            return [dict(r) for r in rows]

    def list_ready_oldest_first(self) -> list[dict[str, Any]]:
        with self._lock, self._conn() as c:
            rows = c.execute(
                "SELECT * FROM jobs WHERE status='ready' ORDER BY completed_at ASC"
            ).fetchall()
            return [dict(r) for r in rows]

    def get_setting(self, key: str, default: str | None = None) -> str | None:
        with self._lock, self._conn() as c:
            row = c.execute("SELECT value FROM settings WHERE key = ?", (key,)).fetchone()
            return row["value"] if row else default

    def set_setting(self, key: str, value: str) -> None:
        with self._lock, self._conn() as c:
            c.execute(
                "INSERT INTO settings(key, value) VALUES(?, ?) "
                "ON CONFLICT(key) DO UPDATE SET value = excluded.value",
                (key, value),
            )

    def get_engine_stats_7d(self, now: int | None = None) -> dict[str, Any]:
        now = now or int(time.time())
        cutoff = now - 7 * 86400
        with self._lock, self._conn() as c:
            rows = c.execute(
                """SELECT status, error_code, completed_at FROM jobs
                   WHERE completed_at IS NOT NULL AND completed_at >= ?
                   AND status IN ('ready', 'failed')
                   ORDER BY completed_at DESC""",
                (cutoff,),
            ).fetchall()
        succeeded = sum(1 for r in rows if r["status"] == "ready")
        failed = sum(1 for r in rows if r["status"] == "failed")
        consec = 0
        for r in rows:
            if r["status"] == "failed" and r["error_code"] != "INTERRUPTED":
                consec += 1
            else:
                break
        last_ok = next((r["completed_at"] for r in rows if r["status"] == "ready"), None)
        return {
            "total": len(rows),
            "succeeded": succeeded,
            "failed": failed,
            "consecutive_failures": consec,
            "last_success_at": last_ok,
        }
