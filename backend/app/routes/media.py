import asyncio
from pathlib import Path
from tempfile import NamedTemporaryFile
from urllib.parse import quote
from fastapi import APIRouter, HTTPException, Query, Request
from fastapi.responses import Response, StreamingResponse
import httpx
from pydantic import BaseModel

from app.media_runner import WorkerError, run_worker
from app.security import SSRFError, validate_public_url

router = APIRouter()


class InspectIn(BaseModel):
    url: str


@router.post("/api/inspect")
async def inspect_url(body: InspectIn, request: Request) -> dict:
    try:
        url = validate_public_url(body.url)
    except SSRFError as exc:
        raise HTTPException(403, str(exc)) from exc
    s = request.app.state.settings
    try:
        data = await run_worker(
            {"action": "inspect", "url": url, "cookies_file": str(s.cookies_file)},
            s.pydeps_dir,
        )
    except WorkerError as exc:
        raise HTTPException(422, {"code": exc.code, "message": exc.message}) from exc
    if s.max_duration_sec and data["duration"] > s.max_duration_sec:
        raise HTTPException(422, {"code": "DURATION_EXCEEDED", "message": "Media exceeds MAX_DURATION_SEC."})
    eid = request.app.state.inspect_cache.put(data)
    return {k: v for k, v in data.items() if k not in {"preview_url", "preview_headers"}} | {"inspect_id": eid}


@router.get("/api/preview/{inspect_id}")
async def proxy_preview(inspect_id: str, request: Request) -> StreamingResponse:
    item = request.app.state.inspect_cache.get(inspect_id)
    if not item or not item.get("preview_url"):
        raise HTTPException(404, "Preview expired or unavailable.")
    headers = dict(item.get("preview_headers") or {})
    if rng := request.headers.get("range"):
        headers["Range"] = rng
    client = httpx.AsyncClient(follow_redirects=True, timeout=30.0)
    req = client.build_request("GET", item["preview_url"], headers=headers)
    upstream = await client.send(req, stream=True)
    out_headers = {
        k: v for k, v in upstream.headers.items()
        if k.lower() in {"content-type", "content-length", "content-range", "accept-ranges"}
    }
    out_headers.setdefault("Accept-Ranges", "bytes")

    async def stream():
        try:
            async for chunk in upstream.aiter_bytes(65536):
                yield chunk
        finally:
            await upstream.aclose()
            await client.aclose()

    return StreamingResponse(stream(), status_code=upstream.status_code, headers=out_headers)


@router.get("/api/thumbnail/{inspect_id}")
async def download_thumbnail(
    inspect_id: str,
    request: Request,
    format: str = Query("jpg", pattern="^(jpg|png|webp)$"),
) -> Response:
    item = request.app.state.inspect_cache.get(inspect_id)
    if not item or not item.get("thumbnail_url"):
        raise HTTPException(404, "Thumbnail not found or expired.")
    async with httpx.AsyncClient(follow_redirects=True, timeout=15.0) as client:
        r = await client.get(item["thumbnail_url"])
        r.raise_for_status()
    with NamedTemporaryFile(suffix=".img", delete=False) as src_f, NamedTemporaryFile(suffix=f".{format}", delete=False) as dst_f:
        src_p, dst_p = Path(src_f.name), Path(dst_f.name)
    try:
        src_p.write_bytes(r.content)
        proc = await asyncio.create_subprocess_exec(
            "ffmpeg", "-y", "-i", str(src_p), str(dst_p),
            stdout=asyncio.subprocess.DEVNULL, stderr=asyncio.subprocess.DEVNULL,
        )
        await proc.wait()
        if proc.returncode != 0 or not dst_p.exists():
            raise HTTPException(500, "Failed to convert thumbnail.")
        data = dst_p.read_bytes()
    finally:
        src_p.unlink(missing_ok=True)
        dst_p.unlink(missing_ok=True)
    mime = {"jpg": "image/jpeg", "png": "image/png", "webp": "image/webp"}[format]
    fname = f"thumbnail.{format}"
    return Response(
        data,
        media_type=mime,
        headers={"Content-Disposition": f"attachment; filename=\"{fname}\"; filename*=UTF-8''{quote(fname)}"},
    )
