from pathlib import Path
from urllib.parse import quote
from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import FileResponse, StreamingResponse
from pydantic import BaseModel

from app.security import SSRFError, validate_public_url

router = APIRouter()


class CreateJobIn(BaseModel):
    url: str
    title: str = "Media"
    site: str = "Web"
    mode: str
    format: str
    quality: str
    trim_start: float | None = None
    trim_end: float | None = None
    embed_metadata: bool = True


@router.get("/api/jobs")
def list_jobs(request: Request) -> dict:
    jm = request.app.state.jobs
    return {"jobs": jm.db.list_jobs(), "storage": jm.storage_summary()}


@router.post("/api/jobs", status_code=202)
async def create_job(body: CreateJobIn, request: Request) -> dict:
    try:
        url = validate_public_url(body.url)
    except SSRFError as exc:
        raise HTTPException(403, str(exc)) from exc
    if body.trim_start is not None and body.trim_end is not None and body.trim_end - body.trim_start < 2:
        raise HTTPException(400, "Clip length must be at least 2 seconds.")
    jm = request.app.state.jobs
    job = await jm.enqueue(body.model_dump() | {"url": url}, title=body.title, site=body.site)
    return {"job": job}


@router.post("/api/jobs/{job_id}/retry", status_code=202)
async def retry_job(job_id: str, request: Request) -> dict:
    job = await request.app.state.jobs.retry(job_id)
    if not job:
        raise HTTPException(409, "Job not found or not retryable.")
    return {"job": job}


@router.delete("/api/jobs/completed")
async def clear_completed(request: Request) -> dict:
    rows = request.app.state.jobs.db.delete_completed_jobs()
    for r in rows:
        if r.get("file_path"):
            Path(r["file_path"]).unlink(missing_ok=True)
        await request.app.state.jobs.bus.publish("job.deleted", {"id": r["id"]})
    await request.app.state.jobs.bus.publish("storage.updated", request.app.state.jobs.storage_summary())
    return {"deleted_count": len(rows)}


@router.delete("/api/jobs/{job_id}")
async def delete_job(job_id: str, request: Request) -> dict:
    ok = await request.app.state.jobs.cancel_or_delete(job_id)
    if not ok:
        raise HTTPException(404, "Job not found.")
    return {"deleted": True}


@router.get("/api/events")
async def sse_events(request: Request) -> StreamingResponse:
    return StreamingResponse(
        request.app.state.jobs.bus.subscribe(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@router.get("/files/{job_id}")
def download_file(job_id: str, request: Request) -> FileResponse:
    job = request.app.state.jobs.db.get_job(job_id)
    if not job or job["status"] != "ready" or not job.get("file_path"):
        raise HTTPException(404, "File not ready or expired.")
    fp = Path(job["file_path"])
    if not fp.exists():
        raise HTTPException(404, "File no longer exists on disk.")
    fname = job.get("file_name") or fp.name
    return FileResponse(
        fp,
        media_type=job.get("mime_type") or "application/octet-stream",
        headers={
            "Content-Disposition": f"attachment; filename=\"collapse-media{fp.suffix}\"; filename*=UTF-8''{quote(fname)}",
            "Accept-Ranges": "bytes",
        },
    )
