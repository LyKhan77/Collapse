import os
from fastapi import APIRouter, File, HTTPException, Request, UploadFile
from pydantic import BaseModel

from app.engine import UpdateInProgressError

router = APIRouter()


class PatchSettingsIn(BaseModel):
    ttl_hours: int


@router.get("/api/settings")
def get_settings(request: Request) -> dict:
    s = request.app.state.settings
    jm = request.app.state.jobs
    st = jm.storage_summary()
    return {
        "ttl_hours": st["ttl_hours"],
        "max_jobs": s.max_jobs,
        "cookies_configured": s.cookies_file.exists(),
        "storage_used_bytes": st["used_bytes"],
        "storage_quota_bytes": st["quota_bytes"],
    }


@router.patch("/api/settings")
async def patch_settings(body: PatchSettingsIn, request: Request) -> dict:
    if body.ttl_hours not in {1, 6, 24}:
        raise HTTPException(400, "ttl_hours must be 1, 6, or 24.")
    jm = request.app.state.jobs
    jm.db.set_setting("ttl_hours", str(body.ttl_hours))
    await jm.bus.publish("storage.updated", jm.storage_summary())
    return {"ttl_hours": body.ttl_hours}


@router.post("/api/settings/cookies")
async def upload_cookies(request: Request, file: UploadFile = File(...)) -> dict:
    raw = await file.read()
    if len(raw) > 2 * 1024 * 1024 or b"\x00" in raw:
        raise HTTPException(400, "Invalid cookies.txt file.")
    cf = request.app.state.settings.cookies_file
    cf.parent.mkdir(parents=True, exist_ok=True)
    cf.write_bytes(raw)
    try:
        os.chmod(cf, 0o600)
    except OSError:
        pass
    return {"cookies_configured": True}


@router.delete("/api/settings/cookies")
def delete_cookies(request: Request) -> dict:
    request.app.state.settings.cookies_file.unlink(missing_ok=True)
    return {"cookies_configured": False}


@router.post("/api/settings/purge")
async def purge_cache(request: Request) -> dict:
    freed = await request.app.state.jobs.purge_cache()
    return {"freed_bytes": freed}


@router.get("/api/engine/status")
def engine_status(request: Request) -> dict:
    return request.app.state.engine.status()


@router.post("/api/engine/check-update")
async def engine_check(request: Request) -> dict:
    return await request.app.state.engine.check_update()


@router.post("/api/engine/update")
async def engine_update(request: Request) -> dict:
    if not request.app.state.settings.enable_self_update:
        raise HTTPException(403, "Self-update disabled. Set ENABLE_SELF_UPDATE=true.")
    try:
        return await request.app.state.engine.apply_update()
    except UpdateInProgressError as exc:
        raise HTTPException(409, str(exc)) from exc
    except Exception as exc:
        raise HTTPException(502, str(exc)) from exc


@router.delete("/api/engine/update")
async def engine_rollback(request: Request) -> dict:
    if not request.app.state.settings.enable_self_update:
        raise HTTPException(403, "Self-update disabled. Set ENABLE_SELF_UPDATE=true.")
    return await request.app.state.engine.rollback()
