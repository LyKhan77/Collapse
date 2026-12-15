import time
from app.db import Database


def test_job_crud_and_interrupted_recovery(tmp_path):
    db = Database(tmp_path / "collapse.db")
    db.init()
    now = int(time.time())
    db.create_job({
        "id": "j1", "url": "https://youtu.be/abc", "site": "YouTube",
        "title": "Test Video", "mode": "video", "format": "mp4_universal",
        "quality": "1080p", "trim_start": None, "trim_end": None,
        "embed_metadata": 1, "status": "downloading", "created_at": now,
    })
    assert db.get_job("j1")["title"] == "Test Video"
    changed = db.mark_interrupted_jobs()
    assert changed == 1
    assert db.get_job("j1")["status"] == "failed"
    assert db.get_job("j1")["error_code"] == "INTERRUPTED"


def test_engine_health_7d_stats_and_consecutive_failures(tmp_path):
    db = Database(tmp_path / "collapse.db")
    db.init()
    now = int(time.time())
    for idx, (status, err) in enumerate([
        ("ready", None),
        ("failed", "EXTRACTION_FAILED"),
        ("failed", "EXTRACTION_FAILED"),
    ]):
        db.create_job({
            "id": f"j{idx}", "url": "https://youtu.be/x", "site": "YouTube",
            "title": f"V{idx}", "mode": "video", "format": "mp4_universal",
            "quality": "1080p", "trim_start": None, "trim_end": None,
            "embed_metadata": 1, "status": status, "error_code": err,
            "created_at": now + idx, "completed_at": now + idx,
        })
    stats = db.get_engine_stats_7d(now)
    assert stats["total"] == 3
    assert stats["succeeded"] == 1
    assert stats["failed"] == 2
    assert stats["consecutive_failures"] == 2
