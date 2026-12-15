from __future__ import annotations
import json
from pathlib import Path
import subprocess
import sys
import time
from typing import Any
import urllib.request

_IPC_OUT = sys.stdout


def emit(obj: dict[str, Any]) -> None:
    _IPC_OUT.write(json.dumps(obj) + "\n")
    _IPC_OUT.flush()


def classify_ytdlp_error(msg: str) -> tuple[str, str]:
    low = msg.lower()
    if "sign in to confirm" in low or "not a bot" in low:
        return "BOT_CHECK", "YouTube requested bot verification. Upload cookies.txt in Settings and retry."
    if "is live" in low or "live event will begin" in low:
        return "LIVE_UNSUPPORTED", "Active livestreams are not supported in v1."
    if "private video" in low or "video unavailable" in low:
        return "PRIVATE_OR_DELETED", "This video is private or unavailable."
    if "not available in your country" in low or "geo" in low:
        return "GEO_BLOCKED", "This video is geo-blocked from this server location."
    if "requested format is not available" in low:
        return "FORMAT_UNAVAILABLE", "No downloadable formats returned by source. Check cookies.txt or update yt-dlp."
    return "EXTRACTION_FAILED", msg.strip()[:300] or "Failed to extract media."


def build_ffmpeg_post_args(
    src: Path,
    dst: Path,
    mode: str,
    fmt: str,
    quality: str = "192",
    trim_start: float | None = None,
    trim_end: float | None = None,
    embed_metadata: bool = True,
    title: str = "",
    artist: str = "",
    thumb_path: Path | None = None,
) -> list[str]:
    args = ["ffmpeg", "-y"]
    if trim_start is not None:
        args += ["-ss", f"{trim_start:.3f}"]
    if trim_end is not None:
        args += ["-to", f"{trim_end:.3f}"]
    args += ["-i", str(src)]
    if mode == "audio":
        if thumb_path and embed_metadata and fmt in {"mp3", "m4a", "flac"}:
            args += ["-i", str(thumb_path), "-map", "0:a", "-map", "1:v", "-disposition:v", "attached_pic"]
        else:
            args += ["-vn"]
        codec_map = {
            "mp3": ["-c:a", "libmp3lame", "-b:a", f"{quality}k"],
            "m4a": ["-c:a", "aac", "-b:a", f"{quality}k"],
            "opus": ["-c:a", "libopus", "-b:a", f"{quality}k"],
            "flac": ["-c:a", "flac"],
            "wav": ["-c:a", "pcm_s16le"],
        }
        args += codec_map[fmt]
        if embed_metadata and fmt != "wav":
            if title:
                args += ["-metadata", f"title={title}"]
            if artist:
                args += ["-metadata", f"artist={artist}"]
    else:
        if mode == "video_only":
            args += ["-an"]
        if fmt == "mp4_universal":
            args += ["-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-pix_fmt", "yuv420p"]
            if mode != "video_only":
                args += ["-c:a", "aac", "-b:a", "192k"]
            args += ["-movflags", "+faststart"]
        else:
            args += ["-c", "copy"]
    args.append(str(dst))
    return args


def convert_local_file_for_test(
    src: Path,
    dst: Path,
    mode: str,
    fmt: str,
    quality: str = "192",
    trim_start: float | None = None,
    trim_end: float | None = None,
    embed_metadata: bool = True,
    title: str = "",
    artist: str = "",
    thumb_path: Path | None = None,
) -> None:
    cmd = build_ffmpeg_post_args(
        src, dst, mode, fmt, quality, trim_start, trim_end,
        embed_metadata, title, artist, thumb_path,
    )
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)


def _ytdlp_base_opts(cookies_file: str | None) -> dict[str, Any]:
    opts: dict[str, Any] = {
        "quiet": True,
        "no_warnings": True,
        "noprogress": True,
        "noplaylist": True,
        "js_runtimes": {"node": {}, "deno": {}},
        "remote_components": ["ejs:github"],
    }
    if cookies_file and Path(cookies_file).exists():
        opts["cookiefile"] = cookies_file
    return opts


def handle_inspect(req: dict[str, Any]) -> None:
    import yt_dlp

    opts = {**_ytdlp_base_opts(req.get("cookies_file")), "skip_download": True}
    with yt_dlp.YoutubeDL(opts) as ydl:
        info = ydl.extract_info(req["url"], download=False)
    if info.get("is_live"):
        emit({"type": "error", "code": "LIVE_UNSUPPORTED", "message": "Active livestreams are not supported in v1."})
        return
    heights = sorted(
        {f["height"] for f in info.get("formats", []) if f.get("height") and f.get("vcodec") != "none"},
        reverse=True,
    )
    resolutions = [f"{h}p" for h in heights if h in {2160, 1440, 1080, 720, 480, 360}] or ["1080p", "720p", "480p", "360p"]
    extractor = (info.get("extractor_key") or "Web").lower()
    preview_url = next(
        (f["url"] for f in info.get("formats", []) if f.get("ext") == "mp4" and f.get("acodec") != "none" and f.get("vcodec") != "none"),
        None,
    )
    preview_kind = "youtube" if "youtube" in extractor else ("proxy" if preview_url else "none")
    emit({
        "type": "result",
        "data": {
            "url": req["url"],
            "site": info.get("extractor_key") or "Web",
            "video_id": info.get("id") or "",
            "title": info.get("title") or "Untitled media",
            "uploader": info.get("uploader") or info.get("channel") or "Unknown",
            "duration": float(info.get("duration") or 0),
            "source_spec": f"{info.get('resolution') or 'auto'} · {info.get('vcodec') or 'stream'}",
            "resolutions": resolutions,
            "thumbnail_url": info.get("thumbnail") or "",
            "preview_kind": preview_kind,
            "preview_url": preview_url,
            "preview_headers": info.get("http_headers") or {},
            "ytdlp_version": yt_dlp.version.__version__,
        },
    })


def handle_download(req: dict[str, Any]) -> None:
    import yt_dlp
    from yt_dlp.utils import download_range_func

    out_dir = Path(req["output_dir"])
    out_dir.mkdir(parents=True, exist_ok=True)
    raw_tpl = str(out_dir / f"{req['job_id']}_raw.%(ext)s")

    last_emit = 0.0
    last_pct = -10.0

    def hook(d: dict[str, Any]) -> None:
        nonlocal last_emit, last_pct
        if d.get("status") == "downloading":
            total = d.get("total_bytes") or d.get("total_bytes_estimate") or 0
            dl = d.get("downloaded_bytes") or 0
            if total:
                pct = dl / total * 100.0
            elif d.get("fragment_count"):
                pct = (d.get("fragment_index") or 0) / d["fragment_count"] * 100.0
            else:
                pct = 0.0
            pct = round(min(99.0, pct), 1)
            now = time.monotonic()
            if now - last_emit < 0.25 and abs(pct - last_pct) < 2.0:
                return
            last_emit = now
            last_pct = pct
            spd = d.get("speed")
            emit({
                "type": "progress",
                "progress": pct,
                "speed": f"{spd / 1048576:.1f} MB/s" if spd else None,
                "eta": int(d["eta"]) if d.get("eta") else None,
            })

    mode, fmt, quality = req["mode"], req["format"], req["quality"]
    height = int(quality.rstrip("p")) if quality.endswith("p") else 1080
    trim_s, trim_e = req.get("trim_start"), req.get("trim_end")

    opts = _ytdlp_base_opts(req.get("cookies_file"))
    opts["outtmpl"] = raw_tpl
    opts["progress_hooks"] = [hook]
    if mode == "audio":
        opts["format"] = "bestaudio/best"
    elif mode == "video_only":
        opts["format"] = f"bestvideo[height<={height}]/bestvideo"
    else:
        opts["format"] = f"bestvideo[height<={height}]+bestaudio/best[height<={height}]"
    if trim_s is not None and trim_e is not None:
        opts["download_ranges"] = download_range_func(None, [(float(trim_s), float(trim_e))])
        opts["force_keyframes_at_cuts"] = True

    emit({"type": "stage", "stage": "downloading"})
    with yt_dlp.YoutubeDL(opts) as ydl:
        info = ydl.extract_info(req["url"], download=True)
        raw_file = Path(ydl.prepare_filename(info))
        if not raw_file.exists():
            matches = list(out_dir.glob(f"{req['job_id']}_raw.*"))
            if not matches:
                raise FileNotFoundError("Downloaded source file missing.")
            raw_file = matches[0]

    emit({"type": "stage", "stage": "encoding"})
    ext_map = {
        "mp4_universal": "mp4", "mp4_original": "mp4", "mkv": "mkv", "webm": "webm",
        "mp3": "mp3", "m4a": "m4a", "opus": "opus", "flac": "flac", "wav": "wav",
    }
    ext = ext_map[fmt]
    final_path = out_dir / f"{req['job_id']}.{ext}"
    thumb_path: Path | None = None
    embed = bool(req.get("embed_metadata", True))
    if mode == "audio" and embed and fmt in {"mp3", "m4a", "flac"} and info.get("thumbnail"):
        cand = out_dir / f"{req['job_id']}_thumb.img"
        try:
            with urllib.request.urlopen(info["thumbnail"], timeout=10) as resp:
                cand.write_bytes(resp.read())
            thumb_path = cand
        except Exception:
            cand.unlink(missing_ok=True)
    try:
        cmd = build_ffmpeg_post_args(
            raw_file, final_path, mode, fmt, quality,
            embed_metadata=embed,
            title=info.get("title") or "",
            artist=info.get("uploader") or info.get("channel") or "",
            thumb_path=thumb_path,
        )
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    finally:
        raw_file.unlink(missing_ok=True)
        if thumb_path:
            thumb_path.unlink(missing_ok=True)
    emit({
        "type": "result",
        "data": {
            "file_path": str(final_path),
            "file_size": final_path.stat().st_size,
            "ext": ext,
        },
    })


def main() -> None:
    req = json.loads(sys.stdin.read())
    sys.stdout = sys.stderr
    try:
        if req["action"] == "inspect":
            handle_inspect(req)
        elif req["action"] == "download":
            handle_download(req)
        else:
            emit({"type": "error", "code": "INVALID_ACTION", "message": "Unknown worker action."})
    except Exception as exc:
        code, msg = classify_ytdlp_error(str(exc))
        emit({"type": "error", "code": code, "message": msg})


if __name__ == "__main__":
    main()
