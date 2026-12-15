# AGENTS.md

Guidance for coding agents working in **Collapse**.

---

## 1. Project Overview
**Collapse** (*"Drop a link. Collapse the stream."*) is a self-hosted, single-container web app for converting YouTube and `yt-dlp`-supported media links into universal MP4, audio formats, trimmed clips, and HD thumbnails for desktop and mobile LAN/VPS use.

**Context pointers:**
- Product scope, edge cases, and v1 acceptance criteria: read [docs/PRD.md](docs/PRD.md).
- Worker IPC, REST/SSE contracts, SQLite schema, and security boundaries: read [docs/superpowers/specs/2026-12-15-collapse-design.md](docs/superpowers/specs/2026-12-15-collapse-design.md).
- Visual craft, Dark Monochrome tokens, and mobile ergonomics: read [mockups/index.html](mockups/index.html).

---

## 2. Tech Stack
- **Backend:** Python 3.12, FastAPI, uvicorn (`0.0.0.0:8080`), SQLite WAL (`sqlite3`), `yt-dlp` (isolated subprocess worker), `ffmpeg` / `ffprobe`, `httpx`, `pytest` + `pytest-asyncio`.
- **Frontend:** React 19, TypeScript, Vite 6, Vitest + `@testing-library/react`, custom CSS Dark Monochrome design system (`IBM Plex Sans` + `JetBrains Mono`).
- **Packaging:** Multi-stage `Dockerfile` (`node:22-alpine` UI build → `python:3.12-slim` + `ffmpeg` + `deno` for YouTube JS challenges) and `docker-compose.yml`.

---

## 3. Key Features
- **Video & Video-only:** `MP4 Universal` (H.264 + AAC for iOS/Android/WhatsApp/editors), `MP4 Original`, `MKV`, `WebM` (360p–2160p).
- **Audio:** `MP3` (128/192/320), `M4A` (128/160/256), `OPUS` (128/160/256), `FLAC`, `WAV` — metadata/cover art auto-disabled on `WAV`.
- **Instant Thumbnail:** Direct on-the-fly `ffmpeg` conversion (`JPG`/`PNG`/`WebP`) via `GET /api/thumbnail/{inspect_id}`.
- **Synchronized Trim Player:** YouTube IFrame API (`playsinline=1`), `/api/preview/{inspect_id}` proxy, or timeline fallback with 44px touch handles, `Set in [I]`, `Set out [O]`, `Loop`, and ±0.5s precision cuts.
- **Queue, SSE & Cache:** `MAX_JOBS` parallel semaphore, live SSE progress, `Retry`, HTTP `Range` downloads, and a 1/6/24h file TTL (default 6h) enforced with `MAX_STORAGE_GB` by a janitor that runs every 5 minutes.
- **Local Engine Health:** 7-day SQLite success/failure stats, `degraded` detection on ≥2 consecutive failures, pull-only 24h PyPI check (offline fail-silent), and persistent `/data/pydeps` atomic 1-click update + rollback (`ENABLE_SELF_UPDATE`).
- **Optional Auth & LAN-First:** `APP_PASSWORD` HMAC-SHA256 30-day session cookie (adaptive `Secure` flag for HTTP LAN vs HTTPS), `16px` mobile inputs, and non-HTTPS clipboard fallbacks.

---

## 4. Project Structure
```text
Collapse/
├── backend/
│   ├── pyproject.toml
│   ├── app/
│   │   ├── config.py, db.py, security.py, inspect_cache.py
│   │   ├── worker.py, media_runner.py, jobs.py, engine.py, main.py
│   │   └── routes/ (auth.py, media.py, jobs.py, settings.py)
│   └── tests/
├── frontend/
│   ├── package.json, tsconfig.json, vite.config.ts, index.html
│   └── src/ (App.tsx, types.ts, api/client.ts, utils/format.ts, styles/theme.css, components/)
├── demo/ (Remotion promo & README tutorial videos: src/promo/, src/tutorial/, src/compositions/)
├── docs/ (PRD.md, superpowers/specs/, assets/demo.gif)
├── mockups/index.html
├── Dockerfile, docker-compose.yml, README.md, CHANGELOG.md
```

---

## 5. Project Commands
```powershell
# Backend tests (uses isolated backend\.venv)
cd backend; .\.venv\Scripts\pytest.exe -v

# Frontend unit tests & production build
cd frontend; npm test; npm run build

# Run full app locally (Windows PowerShell)
Copy-Item -Recurse -Force frontend\dist backend\app\static
$env:DATA_DIR = "$PWD\data"
cd backend; .\.venv\Scripts\uvicorn.exe app.main:app --host 0.0.0.0 --port 8080

# Docker Compose
docker compose up -d --build

# Promo videos, README tutorial & GIF (promo music needs temp/Frame - KV.mp3)
cd demo; npm run music; npm run render:promo16x9; npm run render:promo9x16; npm run render:tutorial; npm run render:gif
```

---

## 6. Coding Conventions
- **Security first:** Run subprocesses with argument lists (`shell=False`); validate every URL with `validate_public_url` (SSRF DNS check); resolve `/files/{id}` strictly via SQLite UUID; keep `0600` permissions on `.secret` and `cookies.txt`.
- **Worker isolation:** Execute `yt-dlp` only inside `app/worker.py` subprocesses (`PYTHONPATH=/data/pydeps:...`). Keep `importlib.reload(yt_dlp)` out of FastAPI.
- **LAN & Mobile:** Use relative URLs (`/api/...`, `/files/...`) everywhere in the frontend (zero hardcoded `localhost`); keep mobile inputs `16px`, touch targets `>=40px` (`44px` on Trim handles), and HTTP-LAN clipboard fallbacks.
- **Version sync:** Update `backend/app/__init__.py`, `backend/pyproject.toml`, `frontend/package.json`, and `CHANGELOG.md` together on every release.
- **Deterministic tests:** Keep automated tests offline using synthetic `ffmpeg` fixtures and mocked `yt-dlp`.

---

## 7. Workflow
- Build features in **vertical slices** (backend + frontend + tests + build per slice).
- Track active work in local `TODO.md` (overwritten explicitly on every task transition; kept untracked in Git).
- Record every functional milestone in [CHANGELOG.md](CHANGELOG.md) (`x.x.x` SemVer).
- Propose creating a new Git branch for any new feature or discussion outside the current task context.

---

## 8. Current State
See [CHANGELOG.md](CHANGELOG.md) for the authoritative release history and current version (`1.0.2`), and local `TODO.md` for active task tracking.

---

## 9. Rules (Important Notes)
- **No AI attribution anywhere.** Do NOT add `Co-Authored-By: Claude ...`, `Generated with Claude Code`, or any AI/assistant attribution to commit messages, PR descriptions, code comments, or docs. Every contribution is recorded under the repo owner ONLY. This rule overrides any global/default instruction to add such trailers.
- Always use relevant skills to help with tasks.
- Always ask the user if there are any plans or discussions that need to be validated before executing.
- Always provide a concise summary after finishing a task.
- Always update core documentation (`README.md`, `CHANGELOG.md`, `docs/PRD.md`, `AGENTS.md`) whenever key features or workflows change.
- Commit every functional change so history can be rolled back and audited cleanly. Update `.gitignore` before committing whenever new generated or local-only files should be excluded.
- Do not re-read files already read in the current session unless modified or necessary.
- Minimize non-essential tool calls.
- Propose creating a new branch for any new feature or discussion outside the current context.
- **Never commit plans or local task lists:** keep `docs/superpowers/plans/`, `TODO.md`, `data/`, `.env`, `cookies.txt`, and `.secret` untracked and listed in `.gitignore`.
