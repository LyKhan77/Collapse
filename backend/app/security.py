from collections import defaultdict, deque
import hashlib
import hmac
import ipaddress
import os
from pathlib import Path
import re
import secrets
import socket
import time
from urllib.parse import urlparse


class SSRFError(ValueError):
    pass


def _resolve_ips(host: str) -> list[str]:
    infos = socket.getaddrinfo(host, None)
    return [info[4][0] for info in infos]


def validate_public_url(raw_url: str) -> str:
    url = raw_url.strip()
    parsed = urlparse(url)
    if parsed.scheme not in {"http", "https"} or not parsed.hostname:
        raise SSRFError("Only valid http(s) URLs are allowed.")
    host = parsed.hostname
    if host.lower() in {"localhost", "localhost.localdomain"}:
        raise SSRFError("Localhost targets are blocked.")
    try:
        ips = [host] if ipaddress.ip_address(host) else []
    except ValueError:
        try:
            ips = _resolve_ips(host)
        except socket.gaierror as exc:
            raise SSRFError(f"Could not resolve host: {host}") from exc
    for ip_str in ips:
        ip = ipaddress.ip_address(ip_str.split("%")[0])
        if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_multicast or ip.is_reserved:
            raise SSRFError("Private or internal network targets are blocked.")
    return url


def _fmt_mmss(sec: float) -> str:
    s = max(0, int(round(sec)))
    return f"{s // 60:02d}m{s % 60:02d}s"


def sanitize_filename(
    title: str,
    quality: str,
    ext: str,
    trim: tuple[float, float] | None = None,
) -> str:
    clean = re.sub(r'[\\/:*?"<>|\x00-\x1f]+', " ", title).strip()
    clean = re.sub(r"\s+", " ", clean) or "collapse-media"
    suffix = f" [{quality}]"
    if trim:
        suffix += f" [{_fmt_mmss(trim[0])}-{_fmt_mmss(trim[1])}]"
    ext_part = f".{ext.lstrip('.')}"
    max_title = max(12, 120 - len(suffix) - len(ext_part))
    return f"{clean[:max_title].rstrip()}{suffix}{ext_part}"


class AuthManager:
    TTL_SEC = 30 * 86400

    def __init__(self, password: str, secret_file: Path) -> None:
        self.password = password
        self._secret = self._load_or_create_secret(secret_file)

    @property
    def enabled(self) -> bool:
        return bool(self.password)

    def _load_or_create_secret(self, path: Path) -> bytes:
        path.parent.mkdir(parents=True, exist_ok=True)
        if path.exists():
            return path.read_bytes()
        secret = secrets.token_bytes(32)
        path.write_bytes(secret)
        try:
            os.chmod(path, 0o600)
        except OSError:
            pass
        return secret

    def verify_password(self, candidate: str) -> bool:
        if not self.enabled:
            return True
        return hmac.compare_digest(candidate.encode(), self.password.encode())

    def issue_token(self, now: int | None = None) -> str:
        exp = (now or int(time.time())) + self.TTL_SEC
        payload = f"{exp}".encode()
        sig = hmac.new(self._secret, payload, hashlib.sha256).hexdigest()
        return f"{exp}.{sig}"

    def verify_token(self, token: str | None, now: int | None = None) -> bool:
        if not self.enabled:
            return True
        if not token or "." not in token:
            return False
        exp_str, sig = token.split(".", 1)
        if not exp_str.isdigit():
            return False
        if int(exp_str) < (now or int(time.time())):
            return False
        expected = hmac.new(self._secret, exp_str.encode(), hashlib.sha256).hexdigest()
        return hmac.compare_digest(sig, expected)


class RateLimiter:
    def __init__(self, limit: int = 5, window_sec: int = 60) -> None:
        self.limit = limit
        self.window_sec = window_sec
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def allow(self, key: str) -> bool:
        now = time.monotonic()
        q = self._hits[key]
        while q and now - q[0] >= self.window_sec:
            q.popleft()
        if len(q) >= self.limit:
            return False
        q.append(now)
        return True
