from fastapi.testclient import TestClient
from app.config import Settings
from app.main import create_app


def test_auth_gate_and_health(tmp_path, monkeypatch):
    monkeypatch.setenv("DATA_DIR", str(tmp_path))
    monkeypatch.setenv("APP_PASSWORD", "opensesame")
    monkeypatch.setenv("CHECK_UPDATES", "false")
    app = create_app(Settings.from_env())
    with TestClient(app) as client:
        h = client.get("/api/health")
        assert h.status_code == 200
        assert h.json()["auth_required"] is True
        assert h.json()["authenticated"] is False

        assert client.get("/api/protected-check").status_code == 401
        assert client.post("/api/auth/login", json={"password": "bad"}).status_code == 401
        ok = client.post("/api/auth/login", json={"password": "opensesame"})
        assert ok.status_code == 200
        h2 = client.get("/api/health")
        assert h2.json()["authenticated"] is True
        assert h2.json()["version"] == "0.1.0"
