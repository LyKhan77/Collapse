from dataclasses import dataclass
from pathlib import Path
import os


def _bool(name: str, default: bool) -> bool:
    v = os.getenv(name)
    if v is None:
        return default
    return v.strip().lower() in {"1", "true", "yes", "on"}


@dataclass(frozen=True)
class Settings:
    host: str
    port: int
    app_password: str
    cookie_secure: bool | None
    max_jobs: int
    ttl_hours: int
    max_storage_gb: float
    max_duration_sec: int | None
    data_dir: Path
    cookies_file: Path
    enable_self_update: bool
    check_updates: bool

    @property
    def db_path(self) -> Path:
        return self.data_dir / "collapse.db"

    @property
    def files_dir(self) -> Path:
        return self.data_dir / "files"

    @property
    def pydeps_dir(self) -> Path:
        return self.data_dir / "pydeps"

    @property
    def secret_file(self) -> Path:
        return self.data_dir / ".secret"

    @classmethod
    def from_env(cls) -> "Settings":
        data_dir = Path(os.getenv("DATA_DIR", "/data"))
        cs = os.getenv("COOKIE_SECURE", "").strip().lower()
        cookie_secure = True if cs == "true" else False if cs == "false" else None
        dur = os.getenv("MAX_DURATION_SEC", "").strip()
        return cls(
            host=os.getenv("HOST", "0.0.0.0"),
            port=int(os.getenv("PORT", "8080")),
            app_password=os.getenv("APP_PASSWORD", ""),
            cookie_secure=cookie_secure,
            max_jobs=max(1, int(os.getenv("MAX_JOBS", "2"))),
            ttl_hours=int(os.getenv("FILE_TTL_HOURS", "6")),
            max_storage_gb=float(os.getenv("MAX_STORAGE_GB", "10")),
            max_duration_sec=int(dur) if dur else None,
            data_dir=data_dir,
            cookies_file=Path(os.getenv("COOKIES_FILE", str(data_dir / "cookies.txt"))),
            enable_self_update=_bool("ENABLE_SELF_UPDATE", False),
            check_updates=_bool("CHECK_UPDATES", True),
        )
