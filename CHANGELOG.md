# Changelog

All notable changes to **Collapse** are documented in this file.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.4.0] - 2026-12-15
### Added
- `TrimPlayer.tsx` supporting YouTube IFrame Player API (`playsinline=1`), `<video playsInline src="/api/preview/{inspect_id}">`, and timeline fallback synchronized with a 44px touch-hitbox dual-handle scrubber, playhead needle, `Play/Pause`, `-5s/+5s`, `Set in [I]`, `Set out [O]`, and `Loop`.
- Backend `< 2s` trim validation test in `test_api.py` alongside `ffmpeg` ±0.5s precision cut verification.
- `Composer.test.tsx` test covering `Trim clip` toggle and transport controls.

## [0.3.0] - 2026-12-15
### Added
- `JobManager` (`jobs.py`) with `asyncio.Semaphore(MAX_JOBS)`, `EventBus` SSE pub/sub, and 5-minute TTL/storage-quota janitor.
- `routes/jobs.py` (`/api/jobs`, `/api/jobs/{id}/retry`, `/api/jobs/completed`, `/api/events`, and `/files/{id}` with `Content-Disposition: attachment` and HTTP `Range`).
- `QueueList.tsx` with live SSE progress, Download, HTTP-LAN Copy link fallback, Retry, Cancel/Delete, Clear finished, and background lattice speed reactivity.
- Integration tests (`test_jobs_and_files.py`) for TTL expiry, oldest-first quota eviction, HTTP `206` Range downloads, path traversal rejection, and retry.

## [0.2.0] - 2026-12-15
### Added
- Ephemeral `InspectCache` (`inspect_cache.py`, 30m TTL) + isolated `yt-dlp` worker (`worker.py`, `media_runner.py`).
- `POST /api/inspect`, `GET /api/preview/{inspect_id}` (Range + upstream headers), and `GET /api/thumbnail/{inspect_id}?format=jpg|png|webp` (on-the-fly `ffmpeg` conversion).
- Frontend `UrlInput` (HTTP-LAN Paste fallback, skeleton, inline `BOT_CHECK` recovery) and `Composer` (4 output tabs, `MP4 Universal`/`Original`/MKV/WebM, WAV cover-art auto-disable, live spec summary).
- Real `ffmpeg` synthetic fixture tests (`conftest.py`, `test_worker_ffmpeg.py`) and Vitest unit tests (`format.test.ts`, `Composer.test.tsx`).

## [0.1.0] - 2026-12-15
### Added
- Backend FastAPI scaffold (`backend/app/config.py`, `db.py`, `security.py`, `routes/auth.py`, `main.py`) with SQLite WAL persistence, SSRF DNS guard, filename sanitizer, and HMAC-SHA256 session cookie auth (`APP_PASSWORD`).
- Minimal `/api/health` auth-aware status + LAN IP startup discovery banner (`0.0.0.0:8080`).
- Dark Monochrome React/Vite shell (`theme.css`, SVG sprite + Collapse architectural `C` logo, `BackgroundField` Gravitational Compression Lattice, `Header`, `LockScreen`).
- Unit & API tests (`test_config.py`, `test_db.py`, `test_security.py`, `test_api.py`).
