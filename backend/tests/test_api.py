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


def test_inspect_ssrf_and_thumbnail_conversion(tmp_path, monkeypatch, sample_media):
    monkeypatch.setenv("DATA_DIR", str(tmp_path))
    monkeypatch.setenv("CHECK_UPDATES", "false")
    app = create_app(Settings.from_env())
    with TestClient(app) as client:
        assert client.post("/api/inspect", json={"url": "http://127.0.0.1:8080/a"}).status_code == 403

        eid = app.state.inspect_cache.put({
            "url": "https://youtu.be/abc",
            "thumbnail_url": "https://example.com/thumb.jpg",
        })

        class FakeResp:
            content = sample_media["thumb"].read_bytes()
            def raise_for_status(self): ...

        class FakeClient:
            async def __aenter__(self): return self
            async def __aexit__(self, *a): ...
            async def get(self, url): return FakeResp()

        monkeypatch.setattr("app.routes.media.httpx.AsyncClient", lambda **kw: FakeClient())
        r = client.get(f"/api/thumbnail/{eid}?format=png")
        assert r.status_code == 200
        assert r.headers["content-type"] == "image/png"
        assert r.content.startswith(b"\x89PNG")
        assert client.get("/api/thumbnail/does-not-exist?format=jpg").status_code == 404


def test_trim_validation_rejects_short_clips(tmp_path, monkeypatch):
    monkeypatch.setenv("DATA_DIR", str(tmp_path))
    monkeypatch.setenv("CHECK_UPDATES", "false")
    app = create_app(Settings.from_env())
    with TestClient(app) as client:
        monkeypatch.setattr("app.routes.jobs.validate_public_url", lambda u: u)
        r = client.post(
            "/api/jobs",
            json={
                "url": "https://youtu.be/abc",
                "mode": "video",
                "format": "mp4_universal",
                "quality": "1080p",
                "trim_start": 10.0,
                "trim_end": 11.0,
            },
        )
        assert r.status_code == 400

