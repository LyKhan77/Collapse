# Collapse

> **Drop a link. Collapse the stream.**  
> Self-hosted media converter (YouTube, TikTok, X, and other `yt-dlp` sources) to universal MP4, MP3, M4A, OPUS, FLAC, WAV, Video-only, and HD thumbnails — packaged in a single Docker container.

---

## Quick Start (Docker Compose)

```bash
docker compose up -d --build
```

Open in your browser:
- Desktop: `http://localhost:8080`
- Phone / Tablet on the same Wi-Fi (LAN): `http://<YOUR_LAN_IP>:8080` (printed in container logs on startup)

### Optional Password Gate
Set `APP_PASSWORD` in `docker-compose.yml` to protect the UI, `/api/*`, and `/files/*` with a 30-day HTTP-only session cookie. Cookie `Secure` is enabled automatically when served behind HTTPS (`X-Forwarded-Proto: https`) so plain HTTP LAN access still works.

### YouTube `cookies.txt` & Engine Updates
- If a VPS/datacenter IP triggers YouTube's bot check, export a Netscape `cookies.txt` from your browser and upload it inside **Server settings** (stored with `0600` permissions in `/data/cookies.txt`).
- `Collapse` checks PyPI once every 24h (`CHECK_UPDATES=true`, fail-silent offline) and tracks 7-day extraction health locally in SQLite. Set `ENABLE_SELF_UPDATE=true` to allow 1-click persistent `yt-dlp` updates into `/data/pydeps` with instant rollback.

### Mobile LAN & HTTPS Notes
- On plain `http://<LAN_IP>:8080`, mobile browsers restrict `navigator.clipboard.readText()`. The **Paste** button falls back gracefully by focusing the URL field, and **Copy link** uses a safe fallback.
- For full browser Clipboard API and PWA install on phones, place Collapse behind a local HTTPS proxy such as Caddy or Tailscale Serve.
- Ensure your host firewall allows inbound TCP on port `8080` for LAN access.

---

## Local Development

```powershell
# Backend
cd backend
python -m venv .venv
.\.venv\Scripts\pip.exe install -e ".[dev]"
.\.venv\Scripts\pytest.exe -v

# Frontend
cd frontend
npm install
npm test
npm run build
```

---

## Copyright Notice
Collapse is a self-hosted personal utility. Users are solely responsible for respecting copyright laws and platform terms for any media they download or convert.
