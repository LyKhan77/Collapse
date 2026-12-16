<div align="center">

<img src="docs/assets/logo.svg" width="64" height="64" alt="Collapse logo" />

# Collapse

**Drop a link. Collapse the stream.**  
Self-hosted, single-container media converter for YouTube and `yt-dlp`-supported sites — clean MP4, lossless audio, frame-exact trimmed clips, and HD thumbnails. Zero ads. Zero cloud.

[![Version](https://img.shields.io/badge/version-1.0.2-FAFAFA?style=flat-square&labelColor=111113&color=242429)](CHANGELOG.md)
[![Python](https://img.shields.io/badge/python-3.12-FAFAFA?style=flat-square&labelColor=111113&color=242429)](backend/pyproject.toml)
[![React](https://img.shields.io/badge/react-19-FAFAFA?style=flat-square&labelColor=111113&color=242429)](frontend/package.json)
[![Docker](https://img.shields.io/badge/docker-single_container-FAFAFA?style=flat-square&labelColor=111113&color=242429)](Dockerfile)
[![Engine](https://img.shields.io/badge/engine-yt--dlp_+_Deno-FAFAFA?style=flat-square&labelColor=111113&color=242429)](Dockerfile)
[![License](https://img.shields.io/badge/license-MIT-FAFAFA?style=flat-square&labelColor=111113&color=242429)](LICENSE)

</div>

---

## Quick Tutorial

![Collapse Demo](docs/assets/demo.gif)

1. **Paste & Inspect** — Paste a YouTube, YouTube Music, TikTok, Instagram, or X link and click **Inspect** to preview resolutions and codecs.
2. **Pick Format & Trim** — Choose `MP4 Universal` (H.264 + AAC), `MP3` / `FLAC` / `WAV`, `Video only`, or `Thumbnail`, then toggle **Trim clip** with synced playback (`Set in [I]`, `Set out [O]`, `Loop`, `±0.5s` cut precision).
3. **Collapse & Download** — Click **Collapse & queue**, watch live SSE progress, and download on desktop or straight to your phone over LAN (`http://<YOUR_LAN_IP>:8080`, HTTP `Range` resume, `1h` / `6h` / `24h` auto-clean TTL).

---

## Why Collapse?

- **Universal Compatibility by Default:** `MP4 Universal` outputs `H.264 + AAC` (`+faststart`) so videos play cleanly on iPhone, Android, WhatsApp, and video editors — while `MP4 Original`, `MKV`, and `WebM` remux without re-encoding when codecs already match.
- **Zero Ads, Zero Tracking:** Runs 100% on your own hardware (homelab, NAS, Raspberry Pi, or VPS) with no external telemetry.
- **LAN & Mobile-First:** Binds to `0.0.0.0:8080`, uses relative API paths (zero hardcoded `localhost`), `16px` anti-zoom inputs on iOS, `44px` touch trim handles, and safe HTTP-LAN clipboard fallbacks.
- **Self-Healing Local Engine:** Tracks 7-day extraction health locally in SQLite, checks PyPI once every 24h (`CHECK_UPDATES=true`, fail-silent offline), and supports persistent 1-click `yt-dlp` updates into `/data/pydeps` with instant rollback.

---

## Supported Formats & Capabilities

| Mode | Formats / Containers | Quality & Options | Notes |
|---|---|---|---|
| **Video** | `MP4 Universal`, `MP4 Original`, `MKV`, `WebM` | `360p` – `2160p (4K)` | `MP4 Universal` ensures `H.264 + AAC`; others fast-remux when possible |
| **Audio** | `MP3`, `M4A`, `OPUS`, `FLAC`, `WAV` | `128–320 kbps` / `Lossless` | Auto-embeds title, artist & cover art (auto-disabled on `WAV`) |
| **Video Only** | `MP4 Universal`, `MP4 Original`, `MKV`, `WebM` | `360p` – `2160p (4K)` | Strips audio track for clean B-roll editing |
| **Thumbnail** | `JPG`, `PNG`, `WebP` | Highest available | Direct on-the-fly `ffmpeg` conversion without cluttering the queue |
| **Trim / Clip** | All Video & Audio modes | `±0.5s` keyframe precision | Synced YouTube IFrame / `/api/preview` player, `Loop`, `I`/`O` shortcuts |

---

## Quick Start (Docker Compose)

```bash
docker compose up -d --build
```

Open Collapse in your browser:
- **Desktop:** `http://localhost:8080`
- **Phone / Tablet (same Wi-Fi):** `http://<YOUR_LAN_IP>:8080` *(printed in container logs on startup)*

### Configuration (Environment Variables)

| Variable | Default | Description |
|---|---|---|
| `HOST` | `0.0.0.0` | Bind address (`0.0.0.0` exposes LAN access) |
| `PORT` | `8080` | HTTP server port |
| `APP_PASSWORD` | *(empty)* | Enables 30-day HMAC-SHA256 session cookie lock across UI, `/api/*`, and `/files/*` |
| `COOKIE_SECURE` | `auto` | Sets cookie `Secure` flag automatically behind HTTPS (`X-Forwarded-Proto`) |
| `MAX_JOBS` | `2` | Maximum concurrent download/encode jobs |
| `FILE_TTL_HOURS` | `6` | Default cache retention (`1`, `6`, or `24` selectable in UI) |
| `MAX_STORAGE_GB` | `10` | Disk cache quota; oldest finished files are evicted when exceeded |
| `MAX_DURATION_SEC` | *(unlimited)* | Optional maximum source duration limit in seconds |
| `DATA_DIR` | `/data` | Persistent directory for `collapse.db`, `files/`, `.secret`, `pydeps/` |
| `COOKIES_FILE` | `/data/cookies.txt` | Path to optional Netscape YouTube cookies file (`0600`) |
| `ENABLE_SELF_UPDATE` | `false` | Allows 1-click persistent `yt-dlp` updates & rollback in `/data/pydeps` |
| `CHECK_UPDATES` | `true` | Pull-only 24h PyPI check for `yt-dlp` updates (fail-silent offline) |

---

## Mobile LAN & YouTube `cookies.txt` Guide

- **HTTP LAN Clipboard & Auth:** Mobile browsers restrict `navigator.clipboard.readText()` on plain `http://<LAN_IP>:8080`. Collapse falls back gracefully by focusing the URL input on **Paste** and using a safe fallback on **Copy link**. For full browser Clipboard API and HTTPS, place Collapse behind Caddy or Tailscale Serve.
- **Firewall:** Allow inbound TCP on port `8080` in your host firewall for devices on your local network.
- **YouTube Bot-Check (`cookies.txt`):** If your IP triggers YouTube bot verification:
  1. Install **Get cookies.txt LOCALLY** in Brave/Chrome.
  2. Open a **Private Window** *(enable "Allow in Private" in extension details)* or a dedicated browser profile, sign into `youtube.com` *(secondary account recommended)*, export `cookies.txt`, and **immediately close that window/profile** so YouTube does not rotate the exported session cookies.
  3. Open **Server settings** in Collapse → **YouTube cookies** → **Upload cookies.txt** → **Retry**.

---

## Architecture

```mermaid
flowchart LR
  B["Browser (Desktop / Phone via LAN)"] -->|"HTTP + SSE"| API["FastAPI + uvicorn (0.0.0.0:8080)"]
  API --> S["Static React/Vite Bundle"]
  API --> Q["JobManager (Semaphore MAX_JOBS)"]
  Q --> W["Isolated Worker (yt-dlp + Deno)"]
  W --> F["ffmpeg / ffprobe"]
  API --> DB[("SQLite WAL (collapse.db)")]
  W --> V["/data/files (TTL Cache)"]
  F --> V
  J["Janitor (every 5 min)"] --> V
  J --> DB
```

- **Worker Isolation:** `yt-dlp` runs exclusively inside `backend/app/worker.py` subprocesses (`PYTHONPATH=/data/pydeps:...`) with `shell=False`, DNS SSRF validation (`validate_public_url`), and UUID-only `/files/{id}` resolution.

---

## Local Development & Testing

```powershell
# Backend tests (isolated .venv, offline deterministic with real ffmpeg)
cd backend
python -m venv .venv
.\.venv\Scripts\pip.exe install -e ".[dev]"
.\.venv\Scripts\pytest.exe -v

# Frontend unit tests & production build
cd frontend
npm install
npm test
npm run build

# Render promo videos, README tutorial & GIF (Remotion v4)
cd demo
npm install
npm run music              # cut 60s/30s beds from temp/Frame - KV.mp3 (not tracked)
npm run render:promo16x9   # 60s master for LinkedIn, X, YouTube
npm run render:promo9x16   # 30s vertical cut for TikTok, IG Reels
npm run render:tutorial    # 15s 1080p 60fps tutorial -> demo/out/readme-tutorial.mp4
npm run render:gif         # 15s seamless loop -> docs/assets/demo.gif
```

---

## Troubleshooting

- **`open //./pipe/dockerDesktopLinuxEngine`:** Docker Desktop is not running yet. Start Docker Desktop until it reports *Engine running*, then re-run `docker compose up -d --build`.
- **`Requested format is not available` / rotated cookies:** Re-export `cookies.txt` from a fresh Private Window and close it immediately after export, or click **Remove** in Settings if the video is public.
- **Port `8080` conflict:** Change `ports: ["8081:8080"]` in `docker-compose.yml` or set `PORT=8081`.

---

## Legal Notice & License

- **Self-Hosted Personal Utility:** Collapse is local, self-hosted software. It does not host, index, cache publicly, or distribute any media content, and is not intended to be operated as a public downloading service.
- **Permitted Use & User Responsibility:** Collapse is intended for personal archiving and format conversion of media you own, content published under permissive/Creative Commons licenses, or material you have explicit permission to download. You are solely responsible for complying with applicable copyright laws and the Terms of Service of any third-party platform.
- **No DRM Circumvention:** Collapse wraps `yt-dlp` and `ffmpeg` and does not bypass DRM, paywalls, or unauthorized private access controls.
- **No Affiliation:** Collapse is an independent project and is not affiliated with, endorsed by, or sponsored by YouTube, Google, TikTok, Instagram, Meta, X, or any other third-party platform. All trademarks belong to their respective owners.
- **License:** Released under the [MIT License](LICENSE). Provided *"as is"*, without warranty or liability of any kind.
