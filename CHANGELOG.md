# Changelog

All notable changes to **Collapse** are documented in this file.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [Unreleased]
### Added
- Remotion promo video (`demo/src/promo/`): 60s 16:9 master (`Promo16x9`, 8 feature chapters) and 30s 9:16 cut (`Promo9x16`) with kinetic captions, a "collapse" line transition, and cuts snapped to the music.
- Remotion README tutorial (`demo/src/tutorial/`, `ReadmeTutorialV2`): 15s seamless 3-step walkthrough (`Paste` → `Format & trim` → `Collapse & download` over LAN) with a persistent progress rail, rendered to `demo/out/readme-tutorial.mp4` (1920×1080 @ 60 fps) and `docs/assets/demo.gif` (960×540 @ 15 fps).
- `npm run music`, `render:promo16x9`, `render:promo9x16`, `render:tutorial`, and `render:gif` scripts in `demo/`.

## [1.0.2] - 2026-12-15
### Fixed
- Replaced unsupported Debian `nodejs` (`20.19.2`) in `Dockerfile` with official `denoland/deno:bin` (`deno`) and `yt-dlp[default]` (`yt-dlp-ejs`) so YouTube signature and n-challenge solving work reliably.
- Classified `Requested format is not available` as `FORMAT_UNAVAILABLE` in `worker.py` with actionable recovery guidance.

## [1.0.1] - 2026-12-15
### Fixed
- Isolated worker `stdout` JSON-lines IPC from stray `yt-dlp` output and ignored non-JSON lines in `media_runner.py`.
- Enabled `js_runtimes: {"node": {}, "deno": {}}` and `noprogress: True` in `worker.py` so YouTube JS challenges use the bundled Node runtime and HLS fragment progress reports cleanly.
- Added catch-all `Exception` handling in `JobManager._run` so unexpected worker failures never leave a job stuck at `downloading 0%`.
- Downloaded best-effort thumbnail in `worker.py` to embed cover art on `MP3`, `M4A`, and `FLAC` outputs.

## [1.0.0] - 2026-12-15
### Added
- Multi-stage `Dockerfile` (`node:22-alpine` UI build → `python:3.12-slim` + `ffmpeg` + `nodejs` runtime + `/api/health` `HEALTHCHECK`).
- Production `docker-compose.yml` (`8080:8080`, `./data:/data`, documented environment variables).
- `README.md` with Docker quickstart, local development setup, mobile LAN/HTTP notes, `cookies.txt` guide, and copyright notice.
- Full end-to-end verification against live FastAPI + React/Vite build (`17` backend pytest tests, `4` frontend Vitest tests, Playwright desktop 1440×900 & mobile 375×812 with zero console errors and zero overflow).

## [0.5.0] - 2026-12-15
### Added
- `EngineService` (`engine.py`) with 100% local 7-day health stats, consecutive failure (`degraded`) detection, pull-only 24h PyPI checker (offline fail-silent), and staging + atomic swap to `/data/pydeps` + rollback.
- `routes/settings.py` (`/api/settings`, `/api/settings/cookies` `0600`, `/api/settings/purge`, `/api/engine/status`, `/api/engine/check-update`, `/api/engine/update`).
- `SettingsDrawer.tsx` wired to `Header` status pill and `BOT_CHECK` recovery alert (`Open settings`), respecting `ENABLE_SELF_UPDATE=false` with clear instructions.
- `test_engine.py` verifying offline fail-silent checks, `/data/pydeps` rollback, `403` when self-update disabled, cookies upload/delete, and TTL validation.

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
