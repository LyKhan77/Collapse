# Collapse — Task List (Vertical Slices)

> Status legend: `[ ]` Pending · `[~]` In Progress · `[x]` Done
> This file is overwritten explicitly on every task transition.

**Current Version:** `0.1.0` → Target `0.2.0`
**Active Slice:** Slice 2 (`v0.2.0`) — URL Inspect, Media Composer & Instant Thumbnail Download

---

## Slice 1 (`v0.1.0`) — Foundation, Auth Gate & Dark Monochrome Shell `[x]`
- [x] Backend: `pyproject.toml`, `config.py`, `db.py`, `security.py`, `routes/auth.py`, `main.py`
- [x] Backend tests: 7 passed (`test_config.py`, `test_db.py`, `test_security.py`, `test_api.py`)
- [x] Frontend: Vite/React/TS scaffold, `theme.css`, `Icons.tsx`, `BackgroundField.tsx`, `Header.tsx`, `LockScreen.tsx`, `api/client.ts` (`npm run build` OK)

## Slice 2 (`v0.2.0`) — URL Inspect, Media Composer & Instant Thumbnail Download `[~]`
- [~] Backend: `inspect_cache.py`, `worker.py` (inspect + ffmpeg post-args), `media_runner.py`, `routes/media.py`
- [ ] Backend tests: `conftest.py`, `test_worker_ffmpeg.py`, media/thumbnail/SSRF tests in `test_api.py`
- [ ] Frontend: `format.ts`, `UrlInput.tsx`, `Composer.tsx` + `format.test.ts`, `Composer.test.tsx`

## Slice 3 (`v0.3.0`) — Conversion Queue, Real-Time SSE, Retry & Range File Downloads `[ ]`
- [ ] Backend: `worker.py` (`handle_download`), `jobs.py` (`JobManager`, `EventBus`, Janitor), `routes/jobs.py`
- [ ] Backend tests: `test_jobs_and_files.py` (TTL, quota eviction, Range 206, retry)
- [ ] Frontend: `QueueList.tsx`, SSE `/api/events` sync, background speed reactivity

## Slice 4 (`v0.4.0`) — Synchronized Video Trim Player & ±0.5s Precision Cuts `[ ]`
- [ ] Backend: precision Trim verification (`ffmpeg` ±0.5s duration + `<2s` validation)
- [ ] Frontend: `TrimPlayer.tsx` (YouTube IFrame / `<video playsinline>` / fallback + 44px scrubber) + `Composer` integration

## Slice 5 (`v0.5.0`) — Local Engine Health, Persistent `yt-dlp` Update/Rollback & Settings Drawer `[ ]`
- [ ] Backend: `engine.py`, `routes/settings.py`, daily update loop, `test_engine.py`
- [ ] Frontend: `SettingsDrawer.tsx`, Engine Health 7d, cookies upload/remove, storage/TTL

## Slice 6 (`v1.0.0`) — Docker Multi-Stage, Compose, README & Full End-to-End Verification `[ ]`
- [ ] Root: `Dockerfile`, `docker-compose.yml`, `README.md`
- [ ] Verification: `pytest`, `vitest`, `npm run build`, live FastAPI + Playwright (1440×900 & 375×812), `docker compose build`
