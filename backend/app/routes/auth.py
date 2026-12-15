from fastapi import APIRouter, HTTPException, Request, Response
from pydantic import BaseModel

from app import __version__

router = APIRouter()


class LoginIn(BaseModel):
    password: str


def _is_secure(request: Request) -> bool:
    s = request.app.state.settings
    if s.cookie_secure is not None:
        return s.cookie_secure
    return request.headers.get("x-forwarded-proto", "").lower() == "https" or request.url.scheme == "https"


@router.get("/api/health")
def health(request: Request) -> dict:
    auth = request.app.state.auth
    authed = auth.verify_token(request.cookies.get("collapse_session"))
    if auth.enabled and not authed:
        return {"status": "ok", "auth_required": True, "authenticated": False}
    eng = getattr(request.app.state, "engine", None)
    if eng is not None:
        st = eng.status()
        return {
            "status": "ok",
            "auth_required": auth.enabled,
            "authenticated": True,
            "version": __version__,
            "ytdlp_version": st["installed_version"],
            "latest_ytdlp_version": st["latest_version"],
            "update_available": st["update_available"],
            "engine_status": st["engine_status"],
        }
    return {
        "status": "ok",
        "auth_required": auth.enabled,
        "authenticated": True,
        "version": __version__,
    }


@router.post("/api/auth/login")
def login(body: LoginIn, request: Request, response: Response) -> dict:
    auth = request.app.state.auth
    ip = request.client.host if request.client else "unknown"
    if not request.app.state.rate_limiter.allow(ip):
        raise HTTPException(429, "Too many login attempts. Wait one minute.")
    if not auth.verify_password(body.password):
        raise HTTPException(401, "Invalid password.")
    response.set_cookie(
        "collapse_session", auth.issue_token(),
        max_age=auth.TTL_SEC, httponly=True, samesite="lax",
        secure=_is_secure(request), path="/",
    )
    return {"ok": True}


@router.post("/api/auth/logout")
def logout(response: Response) -> dict:
    response.delete_cookie("collapse_session", path="/")
    return {"ok": True}
