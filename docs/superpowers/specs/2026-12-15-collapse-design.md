# Collapse — Technical Design Spec

**Tanggal:** 2026-12-15 · **Status:** Disetujui untuk implementasi · **Basis:** [docs/PRD.md](../../PRD.md) & [mockups/index.html](../../../mockups/index.html)

---

## 1. Keputusan Desain Terkunci (Q1–Q10)

| ID | Keputusan | Rasional |
|---|---|---|
| **Q1** | Eksekusi `yt-dlp` via **isolated worker subprocess** (`python -m app.worker`) dengan `PYTHONPATH=/data/pydeps:...` & IPC JSON-lines di `stdout`. | Menghindari bug `importlib.reload(yt_dlp)`, memungkinkan update/rollback bersih tanpa restart, dan *Cancel* dapat membunuh seluruh process group (`yt-dlp` + `ffmpeg`) seketika. |
| **Q2** | **Trim aktif** selalu memakai `download_ranges` + `--force-keyframes-at-cuts` (±0,5 dtk). **Non-Trim** memakai fast remux jika codec cocok (`MP4 Universal` = H.264 + AAC; transcode hanya jika sumber VP9/AV1/Opus). | Memenuhi target presisi ±0,5 detik untuk klip sekaligus menjaga konversi normal tetap cepat dan hemat CPU. |
| **Q3** | Preview Trim non-YouTube memakai **ephemeral `inspect_id`** (`GET /api/preview/{inspect_id}`, TTL 30 menit di memori server) + passthrough header upstream & HTTP `Range`. | Mencegah endpoint preview menjadi open proxy / SSRF vector karena klien tidak pernah mengirim URL mentah ke `GET /api/preview/*`. |
| **Q4** | Saat `APP_PASSWORD` diisi, autentikasi memakai **stateless HMAC-SHA256 cookie** (berlaku 30 hari, secret `0600` di `/data/.secret`). | Memproteksi seluruh `/api/*`, `/api/events`, dan `/files/*` secara persisten meski container restart; `GET /api/health` tetap terbuka versi minimal untuk Docker healthcheck. Flag `Secure` adaptif HTTPS vs HTTP LAN. |
| **Q5** | `POST /api/jobs/{id}/retry` berlaku untuk semua job `failed` atau `cancelled`. Nama file hasil: `<Judul Aman> [<kualitas>].<ext>` (+ `[MMmSSs-MMmSSs]` jika di-trim, maks 120 karakter). | Konsisten lintas OS (Windows, iOS, Android, macOS) dan memudahkan retry error sementara (mis. sesudah upload `cookies.txt`). |
| **Q6** | Struktur monorepo Git: `backend/`, `frontend/`, root `Dockerfile` & `docker-compose.yml`. Automated test memakai **real `ffmpeg`** (fixture 3 dtk sintetis) + **mock `yt-dlp`**. | Suite tes berjalan 100% offline, deterministik, cepat, dan memverifikasi integrasi `ffmpeg` + `ffprobe` nyata. |
| **Q7** | Tab **Thumbnail** mengunduh langsung via `GET /api/thumbnail/{inspect_id}?format=jpg|png|webp` (konversi on-the-fly via `ffmpeg`, tanpa disimpan ke SQLite/TTL cache). | Menjaga daftar *Queue & recent* tetap bersih dan bebas sampah file gambar kecil. |
| **Q8** | Drawer **Server settings** selalu menampilkan versi terpasang vs terbaru, Engine Health 7 hari, dan tombol *Check*. Saat `ENABLE_SELF_UPDATE=false`, tombol *Update* diganti instruksi singkat. | Transparansi status engine tetap ada tanpa memberi tombol yang gagal. |
| **Q9** | `POST /api/engine/update` memakai **single-update lock** + install ke `/data/pydeps.staging` + **atomic swap** ke `/data/pydeps`. `DELETE /api/engine/update` menghapus `/data/pydeps` untuk rollback. | Job yang sedang berjalan menyelesaikan prosesnya dengan versi lama, sementara job baru langsung memakai versi baru. |
| **Q10** | Tombol `Copy link` menyalin `/files/{id}` dan tetap terproteksi cookie sesi bila `APP_PASSWORD` aktif. | Zero unauthenticated public leak; menjaga model privasi instance pribadi. |

---

## 2. Peta Struktur Repositori & Tanggung Jawab Modul

```text
Collapse/
├── backend/
│   ├── pyproject.toml
│   ├── app/
│   │   ├── __init__.py
│   │   ├── config.py          # Env vars, paths, default settings
│   │   ├── db.py              # SQLite WAL, schema, CRUD jobs & settings, 7-day metrics
│   │   ├── security.py        # SSRF DNS guard, filename sanitizer, HMAC AuthManager, rate limit
│   │   ├── inspect_cache.py   # Ephemeral in-memory inspect_id store (TTL 30m)
│   │   ├── worker.py          # Isolated yt-dlp + ffmpeg CLI/subprocess entrypoint (JSON IPC)
│   │   ├── media_runner.py    # Async subprocess launcher, process-group kill, stream parser
│   │   ├── jobs.py            # JobManager (Semaphore MAX_JOBS), EventBus (SSE), Janitor loop
│   │   ├── engine.py          # Pull-only PyPI checker, 7d health status, /data/pydeps atomic update
│   │   ├── main.py            # FastAPI app, lifespan, auth middleware, LAN IP banner, SPA static
│   │   └── routes/
│   │       ├── auth.py        # /api/auth/login, /api/auth/logout, /api/health
│   │       ├── media.py       # /api/inspect, /api/preview/{id}, /api/thumbnail/{id}
│   │       ├── jobs.py        # /api/jobs*, /api/events, /files/{id}
│   │       └── settings.py    # /api/settings*, /api/engine/*
│   └── tests/
│       ├── conftest.py        # Synthetic 3s MP4/WAV fixtures via ffmpeg, isolated tmp DATA_DIR
│       ├── test_config.py
│       ├── test_db.py
│       ├── test_security.py
│       ├── test_worker_ffmpeg.py
│       ├── test_jobs_and_files.py
│       ├── test_engine.py
│       └── test_api.py
├── frontend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── index.html
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── styles/theme.css
│       ├── api/client.ts      # Relative fetch wrapper, SSE client, HTTP-LAN clipboard helpers
│       ├── types.ts
│       ├── utils/format.ts    # Timecode MM:SS, size estimator, file spec summary
│       └── components/
│           ├── Icons.tsx          # Inline SVG sprite + Collapse architectural C logo
│           ├── BackgroundField.tsx# Gravitational Compression Lattice canvas + reduced-motion
│           ├── Header.tsx
│           ├── LockScreen.tsx
│           ├── UrlInput.tsx       # Paste LAN fallback, skeleton, inline bot-check alert
│           ├── TrimPlayer.tsx     # YT IFrame API / <video playsinline> / fallback + 44px scrubber
│           ├── Composer.tsx       # 4 output tabs, format/resolution/bitrate/WAV rules
│           ├── QueueList.tsx      # Real-time SSE progress, Download, Copy link, Retry, Cancel
│           └── SettingsDrawer.tsx # Engine Health 7d, Check/Update/Rollback, cookies.txt, Storage/TTL
├── Dockerfile                 # Multi-stage: Node 22 build -> Python 3.12 + ffmpeg + nodejs runtime
├── docker-compose.yml
├── README.md
└── .gitignore
```

---

## 3. Kontrak IPC Worker Subprocess (`app/worker.py`)

`media_runner.py` menjalankan `sys.executable -m app.worker` dengan environment `PYTHONPATH` diawali `/data/pydeps` (jika ada) dan mengirim tepat 1 baris JSON melalui `stdin`, lalu membaca JSON-lines dari `stdout`.

### Input `stdin`
- **Inspect:**
  ```json
  {"action": "inspect", "url": "https://youtu.be/...", "cookies_file": "/data/cookies.txt"}
  ```
- **Download / Convert:**
  ```json
  {
    "action": "download",
    "job_id": "uuid",
    "url": "https://youtu.be/...",
    "mode": "video|audio|video_only",
    "format": "mp4_universal|mp4_original|mkv|webm|mp3|m4a|opus|flac|wav",
    "quality": "1080p|192|lossless",
    "trim_start": 72.0,
    "trim_end": 165.0,
    "embed_metadata": true,
    "output_dir": "/data/files",
    "output_stem": "Quiet_Machines_1080p_01m12s-02m45s",
    "cookies_file": "/data/cookies.txt"
  }
  ```

### Output `stdout` (JSON-lines)
- `{"type": "stage", "stage": "downloading|encoding"}`
- `{"type": "progress", "progress": 42.5, "speed": "7.4 MB/s", "eta": 8}`
- `{"type": "result", "data": { ... }}`
- `{"type": "error", "code": "BOT_CHECK", "message": "YouTube requested bot verification..."}`

### Taksonomi Error Code
`INVALID_URL`, `SSRF_BLOCKED`, `LIVE_UNSUPPORTED`, `BOT_CHECK`, `PRIVATE_OR_DELETED`, `GEO_BLOCKED`, `DURATION_EXCEEDED`, `STORAGE_FULL`, `EXTRACTION_FAILED`, `ENCODING_FAILED`, `INTERRUPTED`.

### Terminasi Process Group
- **POSIX:** jalankan `start_new_session=True`, batalkan dengan `os.killpg(proc.pid, signal.SIGTERM)` lalu `SIGKILL` setelah 2 detik.
- **Windows:** jalankan `creationflags=subprocess.CREATE_NEW_PROCESS_GROUP`, batalkan dengan `taskkill /F /T /PID <pid>` agar `ffmpeg` child ikut mati bersih.

---

## 4. Kontrak REST, SSE & Streaming API

Seluruh path **relatif** (`/api/...`, `/files/...`).

| Endpoint | Request / Params | Response Sukses | Status Error Utama |
|---|---|---|---|
| `GET /api/health` | — | Tanpa sesi saat auth aktif: `{"status":"ok","auth_required":true,"authenticated":false}`. Dengan sesi / tanpa `APP_PASSWORD`: tambah `version`, `ytdlp_version`, `latest_ytdlp_version`, `update_available`, `engine_status`. | — |
| `POST /api/auth/login` | `{"password":"..."}` | `200 {"ok":true}` + `Set-Cookie: collapse_session=...; HttpOnly; SameSite=Lax; Path=/` (+ `; Secure` jika HTTPS / `COOKIE_SECURE=true`). | `401`, `429` (>5x/menit/IP) |
| `POST /api/auth/logout` | — | `200 {"ok":true}` (hapus cookie). | — |
| `POST /api/inspect` | `{"url":"https://..."}` | `200 {"inspect_id":"uuid","url":"...","site":"YouTube","video_id":"...","title":"...","uploader":"...","duration":868,"source_spec":"...","resolutions":["2160p",...],"thumbnail_url":"...","preview_kind":"youtube\|proxy\|none"}` | `400`, `403` (SSRF), `422` (`LIVE_UNSUPPORTED`, `BOT_CHECK`, `EXTRACTION_FAILED`) |
| `GET /api/preview/{inspect_id}` | Header `Range` opsional | `200` / `206` stream media `Accept-Ranges: bytes`. | `404` (expired/invalid) |
| `GET /api/thumbnail/{inspect_id}` | `?format=jpg\|png\|webp` | `200` image binary + `Content-Disposition: attachment`. | `400`, `404` |
| `POST /api/jobs` | `{"url","mode","format","quality","trim_start","trim_end","embed_metadata"}` | `202 {"job": {...}}` | `400`, `403`, `409` (`STORAGE_FULL`) |
| `GET /api/jobs` | — | `200 {"jobs": [...], "storage": {"used_bytes","quota_bytes","ttl_hours"}}` | `401` |
| `POST /api/jobs/{id}/retry` | — | `202 {"job": {...}}` (reset status ke `queued`). | `404`, `409` (bukan `failed`/`cancelled`) |
| `DELETE /api/jobs/{id}` | — | `200 {"deleted": true}` (kill worker jika aktif, hapus file & row). | `404` |
| `DELETE /api/jobs/completed` | — | `200 {"deleted_count": N}` | `401` |
| `GET /api/events` | — | `text/event-stream` (`job.updated`, `job.deleted`, `storage.updated`, ping keepalive tiap 15 dtk). | `401` |
| `GET /files/{id}` | Header `Range` opsional | `200` / `206` dengan `Content-Disposition: attachment; filename="..."; filename*=UTF-8''...` & `Accept-Ranges: bytes`. | `404` (not ready / expired) |
| `GET /api/settings` | — | `200 {"ttl_hours":6,"max_jobs":2,"cookies_configured":false,"storage_used_bytes":...,"storage_quota_bytes":...}` | `401` |
| `PATCH /api/settings` | `{"ttl_hours":1\|6\|24}` | `200 {"ttl_hours":...}` | `400` |
| `POST / DELETE /api/settings/cookies` | Multipart file `cookies.txt` | `200 {"cookies_configured": true\|false}` | `400` |
| `POST /api/settings/purge` | — | `200 {"freed_bytes": ...}` (hapus seluruh file selesai + row selesai). | `401` |
| `GET /api/engine/status` | — | `200 {"installed_version","latest_version","update_available","last_checked_at","engine_status":"healthy\|degraded","consecutive_failures","last_success_at","stats_7d":{"total","succeeded","failed"},"overlay_active":bool,"self_update_enabled":bool}` | `401` |
| `POST /api/engine/check-update` | — | `200` (payload sama dengan `/status`, fail-silent bila offline). | `401` |
| `POST / DELETE /api/engine/update` | — | `200` (install ke `/data/pydeps` via staging+atomic swap, atau hapus `/data/pydeps` saat DELETE). | `403` (disabled), `409` (update in progress), `502` |

---

## 5. Skema SQLite & Siklus Hidup Storage

Database berjalan dalam mode `PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;`.

```sql
CREATE TABLE IF NOT EXISTS jobs (
  id TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  site TEXT NOT NULL,
  title TEXT NOT NULL,
  mode TEXT NOT NULL,           -- video | audio | video_only
  format TEXT NOT NULL,         -- mp4_universal | mp4_original | mkv | webm | mp3 | m4a | opus | flac | wav
  quality TEXT NOT NULL,
  trim_start REAL,
  trim_end REAL,
  embed_metadata INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL,         -- queued | downloading | encoding | ready | failed | cancelled
  progress REAL NOT NULL DEFAULT 0,
  speed TEXT,
  eta INTEGER,
  file_path TEXT,
  file_name TEXT,
  file_size INTEGER,
  mime_type TEXT,
  error_code TEXT,
  error_message TEXT,
  created_at INTEGER NOT NULL,
  completed_at INTEGER,
  expires_at INTEGER
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
```

- **Startup Recovery:** Saat aplikasi boot, seluruh job berstatus `queued`, `downloading`, atau `encoding` diubah menjadi `failed` dengan `error_code = 'INTERRUPTED'` dan `error_message = 'Server restarted while job was active. Retry to run again.'`.
- **Janitor Loop (tiap 5 menit):**
  1. Hapus file fisik & row `jobs` dengan `status = 'ready'` dan `expires_at <= now`.
  2. Hitung total ukuran `/data/files`. Selama melebihi `MAX_STORAGE_GB`, hapus job `ready` tertua (`ORDER BY completed_at ASC`).
  3. Sebelum job baru mulai mengunduh, cek ruang tersisa; jika tetap tidak cukup setelah eviksi, gagalkan job dengan `STORAGE_FULL`.

---

## 6. Frontend & Sinkronisasi Playback Trim

- **Visual:** Dark Monochrome (`#09090B` canvas, `#111113` surface, `#FAFAFA` primary CTA, `#E57373` error), font `IBM Plex Sans` + `JetBrains Mono` (`tabular-nums`), logo arsitektural `C`, background canvas *Gravitational Compression Lattice* (damped mouse tracking, 1.8× speed saat ada job aktif, berhenti saat `document.hidden`, statis saat `prefers-reduced-motion`).
- **Sinkronisasi TrimPlayer:**
  - `preview_kind === 'youtube'`: load YouTube IFrame Player API (`playsinline=1`, `controls=0`, `rel=0`) dan sinkronkan dua arah dengan scrubber via polling 100ms saat playing; `Set in [I]`, `Set out [O]`, `Loop`, `-5s/+5s`, dan klik timeline langsung memanggil `player.seekTo()`.
  - `preview_kind === 'proxy'`: `<video playsinline preload="metadata" src="/api/preview/{inspect_id}">` tersinkron langsung via `timeupdate` & `video.currentTime`.
  - `preview_kind === 'none'` (atau jika iframe/video gagal dimuat): fallback ke scrubber timeline dengan indikator waktu & panjang klip yang tetap 100% fungsional.
- **Mobile & LAN Ergonomics:** `viewport-fit=cover`, safe-area padding bawah, `font-size: 16px` untuk semua input di mobile/touch, touch hitbox minimal `40px` (`44×44px` pada handle Trim via `::before`), serta fallback non-HTTPS untuk *Paste* (focus input + toast panduan) dan *Copy link* (`navigator.clipboard` jika `isSecureContext`, fallback `<textarea>` + `execCommand('copy')`).

---

## 7. Keamanan & Deployment

- **Keamanan:** `shell=False` di seluruh pemanggilan `ffmpeg`/`ffprobe`/`pip`; DNS resolution pre-check untuk memblokir `127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16`, `::1`, `fc00::/7`; sanitasi nama file; file lookup murni lewat `jobs.id` UUID; permission `0600` pada `/data/.secret` dan `/data/cookies.txt`; rate limit login 5×/menit/IP.
- **Docker Multi-Stage:** Stage 1 (`node:22-alpine`) menjalankan `npm ci && npm run build`; Stage 2 (`python:3.12-slim`) menginstall `ffmpeg`, `nodejs` (runtime JS untuk `yt-dlp`), dan Python dependencies, menyalin `dist/` ke `backend/app/static`, dan menjalankan `uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8080}`.
- **LAN Discovery:** Saat startup, server mendeteksi IP lokal (`socket` UDP probe non-blocking ke `8.8.8.8:80` tanpa mengirim paket) dan mencetak `Local: http://localhost:8080` serta `LAN: http://<LAN_IP>:8080`.
