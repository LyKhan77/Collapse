import asyncio
from contextlib import asynccontextmanager
from pathlib import Path
import socket
from fastapi import FastAPI, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from app.config import Settings
from app.db import Database
from app.engine import EngineService
from app.inspect_cache import InspectCache
from app.jobs import JobManager
from app.routes import auth, jobs, media, settings as settings_routes
from app.security import AuthManager, RateLimiter


def _lan_ip() -> str:
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("8.8.8.8", 80))
            return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"


def create_app(cfg: Settings | None = None) -> FastAPI:
    cfg = cfg or Settings.from_env()

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        cfg.data_dir.mkdir(parents=True, exist_ok=True)
        cfg.files_dir.mkdir(parents=True, exist_ok=True)
        db = Database(cfg.db_path)
        db.init()
        db.mark_interrupted_jobs()
        jm = JobManager(cfg, db)
        eng = EngineService(cfg, db)
        app.state.settings = cfg
        app.state.db = db
        app.state.jobs = jm
        app.state.engine = eng
        app.state.auth = AuthManager(cfg.app_password, cfg.secret_file)
        app.state.rate_limiter = RateLimiter()
        app.state.inspect_cache = InspectCache()
        print(f"Collapse listening on http://localhost:{cfg.port} and http://{_lan_ip()}:{cfg.port}")

        async def janitor_loop() -> None:
            while True:
                await jm.run_janitor_once()
                await asyncio.sleep(300)

        async def update_loop() -> None:
            while True:
                await eng.check_update()
                await asyncio.sleep(86400)

        t_janitor = asyncio.create_task(janitor_loop())
        t_updates = asyncio.create_task(update_loop())
        try:
            yield
        finally:
            t_janitor.cancel()
            t_updates.cancel()
            await jm.shutdown()

    app = FastAPI(title="Collapse", lifespan=lifespan)

    @app.middleware("http")
    async def auth_gate(request: Request, call_next):
        p = request.url.path
        protected = p.startswith("/files/") or (
            p.startswith("/api/") and p not in {"/api/health", "/api/auth/login", "/api/auth/logout"}
        )
        if protected and request.app.state.auth.enabled:
            if not request.app.state.auth.verify_token(request.cookies.get("collapse_session")):
                return JSONResponse({"detail": "Authentication required."}, status_code=401)
        return await call_next(request)

    app.include_router(auth.router)
    app.include_router(media.router)
    app.include_router(jobs.router)
    app.include_router(settings_routes.router)

    static_dir = Path(__file__).parent / "static"
    if static_dir.exists() and (static_dir / "assets").exists():
        app.mount("/assets", StaticFiles(directory=static_dir / "assets"), name="assets")

        @app.get("/{full_path:path}")
        def spa_fallback(full_path: str):
            return FileResponse(static_dir / "index.html")

    return app


app = create_app()
