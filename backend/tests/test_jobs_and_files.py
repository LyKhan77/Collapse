import time
from fastapi.testclient import TestClient
from app.config import Settings
from app.db import Database
from app.jobs import JobManager
from app.main import create_app


async def test_janitor_expires_ttl_and_enforces_quota(tmp_path, monkeypatch):
    monkeypatch.setenv("DATA_DIR", str(tmp_path))
    monkeypatch.setenv("MAX_STORAGE_GB", "0.000001")  # ~1073 bytes
    s = Settings.from_env()
    db = Database(s.db_path)
    db.init()
    s.files_dir.mkdir(parents=True, exist_ok=True)

    f1 = s.files_dir / "old.mp4"
    f2 = s.files_dir / "new.mp4"
    f_exp = s.files_dir / "exp.mp4"
    f1.write_bytes(b"a" * 800)
    f2.write_bytes(b"b" * 800)
    f_exp.write_bytes(b"c" * 200)
    now = int(time.time())
    db.create_job({
        "id": "exp", "url": "https://youtu.be/0", "site": "YouTube", "title": "Expired",
        "mode": "video", "format": "mp4_universal", "quality": "1080p",
        "status": "ready", "file_path": str(f_exp), "file_name": "exp.mp4",
        "file_size": 200, "created_at": now - 300, "completed_at": now - 250, "expires_at": now - 5,
    })
    db.create_job({
        "id": "old", "url": "https://youtu.be/1", "site": "YouTube", "title": "Old",
        "mode": "video", "format": "mp4_universal", "quality": "1080p",
        "status": "ready", "file_path": str(f1), "file_name": "old.mp4",
        "file_size": 800, "created_at": now - 200, "completed_at": now - 100, "expires_at": now + 3600,
    })
    db.create_job({
        "id": "new", "url": "https://youtu.be/2", "site": "YouTube", "title": "New",
        "mode": "video", "format": "mp4_universal", "quality": "1080p",
        "status": "ready", "file_path": str(f2), "file_name": "new.mp4",
        "file_size": 800, "created_at": now - 50, "completed_at": now - 10, "expires_at": now + 3600,
    })

    jm = JobManager(s, db)
    await jm.run_janitor_once(now=now)
    assert not f_exp.exists()
    assert not f1.exists()
    assert f2.exists()
    assert db.get_job("old") is None


def test_file_range_download_retry_and_path_traversal(tmp_path, monkeypatch):
    monkeypatch.setenv("DATA_DIR", str(tmp_path))
    monkeypatch.setenv("CHECK_UPDATES", "false")
    app = create_app(Settings.from_env())
    with TestClient(app) as client:
        jm = app.state.jobs
        s = app.state.settings
        s.files_dir.mkdir(parents=True, exist_ok=True)
        fp = s.files_dir / "abc.mp4"
        fp.write_bytes(b"0123456789abcdef")
        jm.db.create_job({
            "id": "abc", "url": "https://youtu.be/x", "site": "YouTube", "title": "Sample",
            "mode": "video", "format": "mp4_universal", "quality": "1080p",
            "status": "ready", "file_path": str(fp), "file_name": "Sample [1080p].mp4",
            "file_size": 16, "mime_type": "video/mp4", "created_at": 1, "completed_at": 2, "expires_at": 9999999999,
        })
        r = client.get("/files/abc", headers={"Range": "bytes=0-3"})
        assert r.status_code == 206
        assert r.content == b"0123"
        assert "attachment;" in r.headers["content-disposition"]
        assert client.get("/files/../../etc/passwd").status_code == 404

        jm.db.create_job({
            "id": "fail1", "url": "https://youtu.be/y", "site": "YouTube", "title": "Failed",
            "mode": "video", "format": "mp4_universal", "quality": "1080p",
            "status": "failed", "error_code": "EXTRACTION_FAILED", "created_at": 3,
        })
        monkeypatch.setattr(jm, "_run", lambda jid: None)
        async def noop_run(jid): ...
        monkeypatch.setattr(jm, "_run", noop_run)
        rr = client.post("/api/jobs/fail1/retry")
        assert rr.status_code == 202
        assert rr.json()["job"]["status"] == "queued"


async def test_job_manager_marks_failed_on_unexpected_exception(tmp_path, monkeypatch):
    monkeypatch.setenv("DATA_DIR", str(tmp_path))
    s = Settings.from_env()
    db = Database(s.db_path)
    db.init()
    jm = JobManager(s, db)

    async def boom(*args, **kwargs):
        raise RuntimeError("boom")

    monkeypatch.setattr("app.jobs.run_worker", boom)
    job = await jm.enqueue(
        {"url": "https://youtu.be/x", "mode": "audio", "format": "mp3", "quality": "192"},
        title="Test", site="YouTube",
    )
    await jm._tasks[job["id"]]
    saved = db.get_job(job["id"])
    assert saved["status"] == "failed"
    assert saved["error_code"] == "INTERNAL_ERROR"
