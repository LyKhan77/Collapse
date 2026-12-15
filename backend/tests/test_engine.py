from fastapi.testclient import TestClient
from app.config import Settings
from app.db import Database
from app.engine import EngineService
from app.main import create_app


async def test_engine_check_update_fail_silent_offline(tmp_path, monkeypatch):
    monkeypatch.setenv("DATA_DIR", str(tmp_path))
    s = Settings.from_env()
    db = Database(s.db_path)
    db.init()
    eng = EngineService(s, db)

    async def boom():
        raise OSError("network unreachable")

    monkeypatch.setattr(eng, "_fetch_pypi_latest", boom)
    status = await eng.check_update()
    assert status["installed_version"]
    assert status["engine_status"] == "healthy"


async def test_engine_rollback_removes_pydeps(tmp_path, monkeypatch):
    monkeypatch.setenv("DATA_DIR", str(tmp_path))
    monkeypatch.setenv("ENABLE_SELF_UPDATE", "true")
    s = Settings.from_env()
    db = Database(s.db_path)
    db.init()
    s.pydeps_dir.mkdir(parents=True)
    (s.pydeps_dir / "marker.txt").write_text("x")
    eng = EngineService(s, db)
    res = await eng.rollback()
    assert not s.pydeps_dir.exists()
    assert res["overlay_active"] is False


def test_settings_and_engine_routes(tmp_path, monkeypatch):
    monkeypatch.setenv("DATA_DIR", str(tmp_path))
    monkeypatch.setenv("CHECK_UPDATES", "false")
    app = create_app(Settings.from_env())
    with TestClient(app) as client:
        assert client.post("/api/engine/update").status_code == 403
        assert client.patch("/api/settings", json={"ttl_hours": 24}).status_code == 200
        assert client.patch("/api/settings", json={"ttl_hours": 12}).status_code == 400
        up = client.post("/api/settings/cookies", files={"file": ("cookies.txt", b"# Netscape HTTP Cookie File\n", "text/plain")})
        assert up.status_code == 200 and up.json()["cookies_configured"] is True
        dl = client.delete("/api/settings/cookies")
        assert dl.status_code == 200 and dl.json()["cookies_configured"] is False
