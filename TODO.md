# Collapse — Task List (Vertical Slices)

> Status legend: `[ ]` Pending · `[~]` In Progress · `[x]` Done
> This file is overwritten explicitly on every task transition.

**Current Version:** `1.0.0` (Released)
**Active Slice:** All 6 slices complete

---

## Slice 1 (`v0.1.0`) — Foundation, Auth Gate & Dark Monochrome Shell `[x]`
- [x] Backend: `pyproject.toml`, `config.py`, `db.py`, `security.py`, `routes/auth.py`, `main.py`
- [x] Backend tests: 7 passed
- [x] Frontend: Vite/React/TS scaffold, `theme.css`, `Icons.tsx`, `BackgroundField.tsx`, `Header.tsx`, `LockScreen.tsx`, `api/client.ts`

## Slice 2 (`v0.2.0`) — URL Inspect, Media Composer & Instant Thumbnail Download `[x]`
- [x] Backend: `inspect_cache.py`, `worker.py`, `media_runner.py`, `routes/media.py`
- [x] Backend tests: 11 passed (real `ffmpeg` + SSRF + thumbnail PNG)
- [x] Frontend: `format.ts`, `UrlInput.tsx`, `Composer.tsx` (3 Vitest tests + build OK)

## Slice 3 (`v0.3.0`) — Conversion Queue, Real-Time SSE, Retry & Range File Downloads `[x]`
- [x] Backend: `jobs.py` (`JobManager`, `EventBus`, Janitor), `routes/jobs.py`, `main.py` janitor loop
- [x] Backend tests: 13 passed (`test_jobs_and_files.py`: TTL, quota eviction, Range 206, retry)
- [x] Frontend: `QueueList.tsx`, SSE `/api/events` sync, background speed reactivity (build OK)

## Slice 4 (`v0.4.0`) — Synchronized Video Trim Player & ±0.5s Precision Cuts `[x]`
- [x] Backend: 14 passed (`test_trim_validation_rejects_short_clips` + real `ffmpeg` ±0.5s)
- [x] Frontend: `TrimPlayer.tsx` (YT IFrame / `<video playsinline>` / fallback + 44px scrubber) + `Composer` (4 Vitest tests + build OK)

## Slice 5 (`v0.5.0`) — Local Engine Health, Persistent `yt-dlp` Update/Rollback & Settings Drawer `[x]`
- [x] Backend: `engine.py`, `routes/settings.py`, daily update loop, `test_engine.py` (17 passed)
- [x] Frontend: `SettingsDrawer.tsx`, Engine Health 7d, cookies upload/remove, storage/TTL (build OK)

## Slice 6 (`v1.0.0`) — Docker Multi-Stage, Compose, README & Full End-to-End Verification `[x]`
- [x] Root: `Dockerfile`, `docker-compose.yml`, `README.md`, version `1.0.0`
- [x] Verification: 17 backend pytest passed, 4 frontend Vitest passed, `vite build` OK, live FastAPI + Playwright (1440×900 & 375×812, 0 console errors, 0 overflow, 16px mobile input)
- [ ] Not executed: `docker compose build` (Docker daemon was stopped during verification)
