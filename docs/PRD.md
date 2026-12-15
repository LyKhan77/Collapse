# PRD — Collapse

> **Drop a link. Collapse the stream.**
> *Distill YouTube, TikTok and web media into clean MP4, MP3 or frame-exact clips, processed on your own machine. Zero ads. Zero cloud.*

Versi: 1.1 · Referensi UI interaktif: [mockups/index.html](../mockups/index.html)

---

## 1. Ringkasan Produk & Tujuan

**Collapse** adalah web app self-hosted (satu container Docker) untuk mengonversi link YouTube dan situs media lain yang didukung `yt-dlp` menjadi file video/audio yang kompatibel di mana saja, tanpa iklan dan tanpa tracker.

- **Masalah:** situs konverter publik penuh iklan, tidak privat, membatasi kualitas, dan sering berisi malware. Menjalankan `yt-dlp` + `ffmpeg` manual terlalu teknis untuk keluarga atau rekan tim.
- **Tujuan:** satu halaman sederhana yang bisa dibuka dari laptop maupun HP (lewat IP LAN atau VPS pribadi), hasilnya langsung bisa diputar di iPhone, Android, WhatsApp, dan editor video.
- **Pengguna:** pribadi, keluarga, tim kecil (homelab / NAS / VPS). Tidak ada sistem akun. Proteksi opsional berupa satu password (`APP_PASSWORD`).
- **Bukan tujuan:** layanan publik multi-tenant, library media permanen, atau pengganti downloader playlist skala besar.

## 2. Ruang Lingkup

### In-scope v1

| Area | Rincian |
|---|---|
| Inspeksi URL | Satu URL: judul, channel, durasi, thumbnail, resolusi/codec sumber. |
| Video | **MP4 Universal** (default; H.264 + AAC, remux cepat bila sumber sudah kompatibel, transcode otomatis bila hanya VP9/AV1), **MP4 Original** (remux codec asli), **MKV**, **WebM**. Resolusi 360p–2160p sesuai ketersediaan sumber. |
| Audio | MP3 (128/192/320 kbps), M4A/AAC (128/160/256), OPUS (128/160/256), FLAC, WAV. Embed judul/artis/cover art (default aktif; otomatis nonaktif untuk WAV). |
| Video only | Video tanpa trek audio (bahan editing). |
| Thumbnail | Resolusi tertinggi, format JPG / PNG / WebP. |
| Trim / Clip | Dual-handle scrubber, **preview video tersinkron** dengan playhead, Play/Pause, -5s/+5s, Set in (`I`), Set out (`O`), Loop, input waktu manual. Klip minimal 2 detik. |
| Multi-situs | YouTube diprioritaskan; situs lain yang didukung yt-dlp (TikTok, Instagram, X, Vimeo, dll.) berjalan otomatis. |
| Antrean | Maks. `MAX_JOBS` job paralel (default 2), progress real-time via SSE, status: Queued → Downloading → Encoding → Ready / Failed. |
| Cache sementara | File dihapus otomatis setelah TTL (1 / 6 / 24 jam, default 6) dan dibatasi kuota disk. Dapat diunduh ulang selama TTL. |
| Settings drawer & Engine status | Versi yt-dlp terpasang vs terbaru (cek otomatis 1×/24 jam + manual), engine health 100% lokal (rasio sukses 7 hari & deteksi error ekstraktor beruntun), update 1-klik persisten ke `/data/pydeps` + rollback, upload `cookies.txt`, pemakaian storage + purge, pilihan TTL, info batas job. |
| Password gate | Aktif hanya jika `APP_PASSWORD` diisi. |
| Mobile & LAN | Bind `0.0.0.0`, URL relatif, responsif 375–1440px, touch target ≥ 40–44px, input 16px (anti-zoom iOS), fallback clipboard di HTTP. |

### Out-of-scope (backlog v2)
Playlist/batch banyak URL · subtitle (.srt/.vtt, embed) · multi-user & kuota per akun · library permanen · i18n (v1 hanya UI Inggris ringkas) · livestream aktif.

## 3. Alur Pengguna & Edge Case

**Alur inti:** tempel URL → *Inspect* → pilih tab (Video / Audio / Video only / Thumbnail) → opsi format, kualitas, trim → **Collapse & queue** → lihat progress di *Queue & recent* → **Download**.

**Alur Trim:** aktifkan *Trim clip* → putar preview → tekan `I` / `O` (atau *Set in* / *Set out*) pada titik yang diinginkan, atau seret handle → ringkasan ukuran/durasi berubah langsung → *Collapse & queue*.

**Bot-check YouTube:** error "confirm you're not a bot" → tombol *Open settings* → upload `cookies.txt` → *Retry*.

**Lock screen:** bila `APP_PASSWORD` diisi, semua halaman dan API meminta login; sesi disimpan di cookie.

| Edge case | Perilaku |
|---|---|
| Livestream aktif | Ditolak dengan pesan jelas (`LIVE_UNSUPPORTED`). |
| Video private / dihapus / geo-block | Error spesifik dengan saran (cookies / VPN) di panel hasil inspeksi. |
| Disk penuh / melewati kuota | Hapus file selesai tertua; bila tetap tidak cukup, job gagal dengan pesan `STORAGE_FULL`. |
| Koneksi HP putus saat download | Unduhan dapat dilanjutkan lewat HTTP `Range` selama file belum kedaluwarsa. |
| Container restart saat job berjalan | Job ditandai `failed` (`INTERRUPTED`) dengan tombol retry. |
| URL tidak valid / bukan http(s) | Validasi di UI dan server. |
| Trim di luar durasi | Input ditolak dengan toast; nilai dikembalikan. |
| Ekstraksi gagal beruntun (≥2×) | Engine status berubah ke `degraded` dengan saran kontekstual (update `yt-dlp` bila versi baru tersedia, atau cek `cookies.txt` bila bot-check). |
| Cek update gagal / mode offline | Fail-silent tanpa mengganggu konversi; menampilkan waktu cek terakhir. |

## 4. Desain UI/UX & Identitas Visual

- **Logo:** huruf "C" geometris dengan dua chevron yang menyempit ke blok putih di tengah (media yang "collapse" jadi satu file). SVG tunggal, dipakai juga sebagai favicon dan layar kunci.
- **Warna:** Dark Monochrome — kanvas `#09090B`, surface `#111113`, CTA putih terbalik `#FAFAFA`; merah `#E57373` hanya untuk error.
- **Tipografi:** IBM Plex Sans (UI) + JetBrains Mono khusus data (URL, durasi, bitrate, ukuran, `tabular-nums`).
- **Background:** *Gravitational Compression Lattice* — grid titik yang tertarik ke satu fokus + bingkai tipis yang menyusut; kuat mengikuti kursor, 1,8× lebih cepat saat ada job aktif; berhenti saat tab tersembunyi; statis bila `prefers-reduced-motion`. Ditambah grain halus dan kartu semi-transparan berblur.
- **Layout:** satu kolom di tengah (maks. 780px); progressive disclosure; tanpa modal kecuali drawer Settings.
- **Mobile:** `viewport-fit=cover`, safe-area bawah, touch target ≥ 40px (handle trim 44px hitbox), font input 16px, preview `playsinline`.
- **Aksesibilitas:** fokus terlihat, kontras ≥ 4.5:1, kontrol keyboard (tab, switch, slider), warna bukan satu-satunya indikator.

## 5. Arsitektur & Tech Stack

Satu container, satu port, tanpa CORS.

```mermaid
flowchart LR
  B["Browser (desktop / HP via LAN)"] -->|"HTTP + SSE"| API["FastAPI + uvicorn"]
  API --> S["Static bundle (React + Vite)"]
  API --> Q["Job queue (asyncio.Semaphore)"]
  Q --> Y["yt-dlp (library)"]
  Q --> F["ffmpeg / ffprobe"]
  API --> D[("SQLite collapse.db")]
  Y --> V["/data/files (cache TTL)"]
  F --> V
  J["Janitor (tiap 5 menit)"] --> V
  J --> D
```

- **Backend:** Python 3.12, FastAPI, uvicorn. `yt-dlp` dipakai sebagai library (hook progress, tanpa parsing stdout); runtime JS (Deno/Node) untuk tantangan YouTube.
- **Frontend:** React + Vite + TypeScript, di-build ke static bundle dan dilayani FastAPI.
- **Data:** SQLite (riwayat job + settings). **Progress:** Server-Sent Events.
- **Worker:** in-process, `asyncio.Semaphore(MAX_JOBS)`; proses `ffmpeg`/`yt-dlp` dijalankan tanpa shell.
- **Janitor:** tiap 5 menit hapus file melewati TTL dan menjaga `MAX_STORAGE_GB`.
- **Engine health & persistent yt-dlp overlay:** backend mengecek rilis terbaru secara pull-only (`GET https://pypi.org/pypi/yt-dlp/json`, 1×/24 jam, nol telemetri keluar, dapat dimatikan lewat `CHECK_UPDATES=false`). Rasio sukses/gagal 7 hari dan pola kegagalan beruntun dihitung lokal dari SQLite. Update 1-klik (`ENABLE_SELF_UPDATE=true`) menginstall `yt-dlp` ke `/data/pydeps` (prioritas pertama `PYTHONPATH`) agar bertahan setelah container restart; rollback cukup menghapus `/data/pydeps`.
- **Preview Trim (produksi):** YouTube memakai IFrame Player API (`playsinline=1`, tanpa beban bandwidth server) yang disinkronkan dua arah dengan scrubber. Situs lain atau video yang melarang embed memakai `<video playsinline>` lewat `/api/preview` (proxy stream dengan Range); bila tidak bisa, scrubber tetap berfungsi tanpa preview. Preview di mockup hanya simulasi.

## 6. Kontrak API & Skema Data

Semua path **relatif** (`/api/...`, `/files/...`), sehingga jalan di `localhost`, IP LAN, Tailscale, maupun reverse proxy.

| Method | Path | Fungsi |
|---|---|---|
| GET | `/api/health` | Status server, versi app & yt-dlp (terpasang vs terbaru, `update_available`, `engine_status`). |
| POST | `/api/auth/login` · `/api/auth/logout` | Login/logout (hanya jika `APP_PASSWORD` diisi). |
| POST | `/api/inspect` | `{url}` → metadata + format tersedia. |
| GET | `/api/preview` | Proxy stream preview (Range). |
| POST | `/api/jobs` | Buat job `{url, mode, format, quality, trim_start, trim_end, embed_metadata}`. |
| GET | `/api/jobs` | Daftar job. |
| DELETE | `/api/jobs/{id}` | Batalkan job / hapus file. |
| DELETE | `/api/jobs/completed` | Hapus semua job selesai. |
| GET | `/api/events` | Stream SSE status & progress job. |
| GET | `/files/{id}` | Unduh file (`Content-Disposition: attachment`, MIME akurat, `Accept-Ranges: bytes`). |
| GET · PATCH | `/api/settings` | Baca / ubah TTL. |
| POST · DELETE | `/api/settings/cookies` | Upload / hapus `cookies.txt`. |
| POST | `/api/settings/purge` | Bersihkan cache. |
| GET | `/api/engine/status` | Versi yt-dlp terpasang/terbaru, waktu cek terakhir, statistik sukses/gagal 7 hari, kegagalan beruntun, status overlay `/data/pydeps`. |
| POST | `/api/engine/check-update` | Cek manual versi terbaru yt-dlp ke PyPI. |
| POST · DELETE | `/api/engine/update` | Install update yt-dlp ke `/data/pydeps` (POST) atau rollback ke versi bawaan image (DELETE); butuh `ENABLE_SELF_UPDATE=true`. |

**Tabel `jobs`:** `id` (UUID), `url`, `site`, `title`, `mode`, `format`, `quality`, `trim_start`, `trim_end`, `embed_metadata`, `status`, `progress`, `speed`, `eta`, `file_path`, `file_name`, `file_size`, `mime_type`, `error_code`, `error_message`, `created_at`, `completed_at`, `expires_at`.
**Tabel `settings`:** `key`, `value`.

## 7. Keamanan, Batasan & Reliabilitas

- **Command injection:** proses dijalankan dengan list argumen (`shell=False`); nama file disanitasi; file hanya dicari lewat UUID di database (tidak ada path dari klien).
- **SSRF:** hanya `http`/`https`; DNS di-resolve sebelum request; blokir loopback, link-local, dan IP privat RFC1918.
- **Resource:** `MAX_JOBS`, `MAX_STORAGE_GB`, `MAX_DURATION_SEC` (opsional), timeout proses, child process dibersihkan saat cancel/shutdown.
- **Auth:** bandingkan password constant-time; rate limit login 5×/menit/IP; cookie `HttpOnly; SameSite=Lax`; flag `Secure` otomatis bila HTTPS (`X-Forwarded-Proto`) atau `COOKIE_SECURE=true`, sehingga login via `http://192.168.x.x` tetap berfungsi.
- **Cookies YouTube:** file `cookies.txt` berizin `0600` dan tidak pernah dikembalikan lewat API.
- **Risiko eksternal:** YouTube sering berubah; yt-dlp harus rutin diperbarui, dan IP VPS/datacenter sering memerlukan `cookies.txt`.
- **Hukum:** pengguna bertanggung jawab atas hak cipta konten yang diunduh; README akan memuat pernyataan ini.

## 8. Deployment & Konfigurasi

```yaml
services:
  collapse:
    image: collapse:latest
    build: .
    ports: ["8080:8080"]
    environment:
      - APP_PASSWORD=          # kosongkan untuk tanpa login
    volumes: ["./data:/data"]
    restart: unless-stopped
```

| Env | Default | Keterangan |
|---|---|---|
| `HOST` | `0.0.0.0` | Alamat bind (agar terbuka di LAN). |
| `PORT` | `8080` | Port server. |
| `APP_PASSWORD` | kosong | Aktifkan password gate. |
| `COOKIE_SECURE` | auto | Paksa flag `Secure` pada cookie sesi. |
| `MAX_JOBS` | `2` | Job paralel. |
| `FILE_TTL_HOURS` | `6` | TTL file hasil (opsi UI: 1/6/24). |
| `MAX_STORAGE_GB` | `10` | Kuota cache. |
| `MAX_DURATION_SEC` | tak terbatas | Batas durasi sumber. |
| `DATA_DIR` | `/data` | DB dan file. |
| `COOKIES_FILE` | `/data/cookies.txt` | Lokasi cookies. |
| `ENABLE_SELF_UPDATE` | `false` | Izinkan update 1-klik & rollback yt-dlp ke `/data/pydeps` dari UI. |
| `CHECK_UPDATES` | `true` | Cek versi terbaru yt-dlp tiap 24 jam (set `false` untuk mode offline). |

Saat start, log mencetak `http://localhost:8080` dan `http://<IP LAN>:8080` agar mudah dibuka dari HP. Pastikan firewall host mengizinkan port tersebut. Untuk Clipboard API dan PWA penuh di HP diperlukan HTTPS (reverse proxy Caddy atau Tailscale); tanpa itu, tombol *Paste* memakai fallback (fokus ke input, tempel manual).

## 9. Kriteria Sukses & Verifikasi v1

- [ ] MP4 Universal dari video 4K VP9 dapat diputar di iPhone dan Android (H.264/AAC).
- [ ] MP3 memiliki tag judul/artis dan cover art; WAV tidak mencoba embed.
- [ ] Trim: durasi file hasil sesuai pilihan (toleransi ±0,5 dtk); preview tersinkron dengan scrubber (seek, loop, set in/out).
- [ ] Dari HP di Wi-Fi yang sama, `http://<IP LAN>:8080` terbuka, hasil bisa diunduh dan dilanjutkan (Range), login berfungsi tanpa HTTPS.
- [ ] Layar 375px: tidak ada horizontal scroll dan tidak ada auto-zoom saat fokus input.
- [ ] Setelah TTL, file dan baris job terhapus; kuota disk ditegakkan.
- [ ] Bot-check YouTube bisa dipulihkan lewat upload `cookies.txt`.
- [ ] Uji keamanan: URL `http://127.0.0.1`, `http://192.168.x.x`, `file://` ditolak; path traversal di `/files/*` gagal; login terbatas 5×/menit.
- [ ] Container restart saat job berjalan menandai job `failed` (`INTERRUPTED`) dan dapat di-retry.
- [ ] Engine status menampilkan versi yt-dlp terpasang vs terbaru (fail-silent saat offline), metrik lokal 7 hari akurat, dan update ke `/data/pydeps` bertahan setelah container restart serta dapat di-rollback.
