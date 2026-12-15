from pathlib import Path
from app.config import Settings


def test_settings_defaults_and_paths(tmp_path, monkeypatch):
    monkeypatch.setenv("DATA_DIR", str(tmp_path))
    monkeypatch.setenv("MAX_JOBS", "3")
    s = Settings.from_env()
    assert s.host == "0.0.0.0"
    assert s.port == 8080
    assert s.max_jobs == 3
    assert s.ttl_hours == 6
    assert s.db_path == Path(tmp_path) / "collapse.db"
    assert s.files_dir == Path(tmp_path) / "files"
    assert s.pydeps_dir == Path(tmp_path) / "pydeps"
