import pytest
from app.security import validate_public_url, sanitize_filename, AuthManager, RateLimiter, SSRFError


def test_ssrf_blocks_private_and_non_http(monkeypatch):
    with pytest.raises(SSRFError):
        validate_public_url("file:///etc/passwd")
    with pytest.raises(SSRFError):
        validate_public_url("http://127.0.0.1:8080/test")
    with pytest.raises(SSRFError):
        validate_public_url("http://192.168.1.1/admin")
    monkeypatch.setattr("app.security._resolve_ips", lambda host: ["93.184.216.34"])
    assert validate_public_url("https://youtu.be/dQw4w9WgXcQ") == "https://youtu.be/dQw4w9WgXcQ"


def test_filename_sanitizer_is_safe_and_bounded():
    name = sanitize_filename('My: "Cool" / Video? <4K>', "1080p", "mp4", trim=(72, 165))
    assert "/" not in name and ":" not in name and "?" not in name
    assert "[1080p]" in name
    assert "[01m12s-02m45s]" in name
    assert name.endswith(".mp4")
    assert len(name) <= 120


def test_auth_manager_cookie_and_rate_limiter(tmp_path):
    auth = AuthManager(password="secret123", secret_file=tmp_path / ".secret")
    assert not auth.verify_password("wrong")
    assert auth.verify_password("secret123")
    token = auth.issue_token()
    assert auth.verify_token(token)
    assert not auth.verify_token(token + "x")

    rl = RateLimiter(limit=5, window_sec=60)
    for _ in range(5):
        assert rl.allow("192.168.1.5")
    assert not rl.allow("192.168.1.5")
