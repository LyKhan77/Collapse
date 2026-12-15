# Collapse Promo Video — Design

Tanggal: 2026-12-15 · Status: menunggu persetujuan

## 1. Intent & alasan

Video demo lama (`demo/out/collapse-social-*.mp4`, 22 dtk) kurang menjual dan kurang informatif: satu jendela kecil (880 px di kanvas 1920), teks UI tak terbaca di HP, caption hanya pill mono kecil, dan separuh fitur inti tidak tampil.

Video baru harus terasa seperti video marketing produk: memperlihatkan interaksi UX, menjelaskan apa yang bisa dilakukan tiap fitur inti, punya teks narasi, dan kaya animasi motion.

Dipakai di: hero README GitHub, LinkedIn, X, TikTok, IG Reels.

## 2. Goals, non-goals, anti-goals

**Goals**
- Master 16:9, ±60 dtk, seluruh fitur inti (8 bab) — README, LinkedIn, X.
- Cutdown 9:16, ±30 dtk, hook + 4 fitur paling menjual — TikTok, Reels.
- GIF hero README pendek (loop) dipotong dari master.
- Bisa dipahami tanpa suara (autoplay mute di LinkedIn/X): semua narasi berupa teks di layar.
- UI terbaca di layar HP: kamera fokus ke elemen yang sedang dipakai.

**Non-goals**
- Voiceover.
- Klip pendek per fitur (opsi C, ditolak).
- Mengubah aplikasi Collapse itu sendiri.
- Menghapus komposisi lama (`Social16x9`, `Social9x16`, `ReadmeTutorial`) — dibiarkan apa adanya.

**Anti-goals** (gagal walau teknis jalan)
- Klaim fitur yang salah atau dilebih-lebihkan.
- Teks narasi tertutup UI TikTok/Reels.
- Meniru branding situs converter nyata di adegan "masalah".
- Hook lambat: 2 dtk pertama tanpa pesan.

## 3. Constraints

- Remotion v4 yang sudah ada di `demo/` (gratis: individu / tim ≤3 orang).
- Visual Dark Monochrome sesuai `mockups/index.html`: `#09090B` / `#111113` / `#18181B`, border `#242429` / `#3A3A42`, teks `#FAFAFA` / `#A1A1AA` / `#84848E`. IBM Plex Sans + JetBrains Mono. Tanpa warna aksen.
- 60 fps (konvensi demo yang ada). 16:9 = 1920×1080, 9:16 = 1080×1920.
- Musik "Frame — KV" (Audio Library Release) wajib dikredit di outro. File musik tidak masuk git: hasil potong dinamai `demo/public/lofi_*` (sudah di `.gitignore`).
- Render deterministik: tanpa timer, tanpa transisi CSS; semua animasi dari `useCurrentFrame()`.

## 4. Approaches

| | Pendekatan | Trade-off |
|---|---|---|
| **1 (dipilih)** | Remotion, scene per fitur, UI tiruan dibesarkan dengan token asli + lapisan teks kinetik | Tajam di semua ukuran, timing penuh, 16:9 & 9:16 pakai scene sama, render deterministik. UI digambar ulang, bukan piksel asli. |
| 2 | Rekam layar app asli (Playwright) + zoom/teks di Remotion | Autentik, tapi butuh backend + internet + YouTube; iframe trim sulit direkam stabil; zoom 1080p buram; ganti timing = rekam ulang. |
| 3 | Render komponen React frontend asli di Remotion | UI identik, tapi komponen bergantung fetch/SSE/iframe/transisi CSS — bentrok dengan render per-frame. |

Pilihan cakupan: **B** — master 60 dtk + cutdown 30 dtk (bukan A: satu video 60 dtk untuk semua; bukan C: B + 7 klip per fitur). Dipilih pengguna mengikuti rekomendasi.

## 5. Musik

Sumber: `temp/Frame - KV.mp3` (190 dtk, 48 kHz stereo). Batas seksi dari RMS per detik:

- 0–21: intro pelan, dip di 21.
- 22–55: energi naik/penuh.
- 56–77: breakdown (energi turun, bervariasi).
- 78–178: penuh lagi; fade alami 179–190.

Potongan (dibuat ffmpeg sekali, bukan dipotong di Remotion):

| File | Rentang track | Fade |
|---|---|---|
| `demo/public/lofi_master60.wav` | 20 → 80 dtk | in 0.3 dtk, out 2.5 dtk |
| `demo/public/lofi_cut30.wav` | 20 → 50 dtk | in 0.3 dtk, out 2.0 dtk |

Efeknya: hook 0–2 dtk di ekor intro yang pelan, energi menghantam tepat saat reveal "Collapse" (dtk ±2); breakdown jatuh di bab tengah master (jeda napas); drop kedua (dtk ±58 master) menutup outro.

Transisi bab di-snap ke onset terkuat dalam jendela itu (daftar onset diukur saat implementasi), bukan ke grid tempo — estimasi BPM tidak andal.

Opsional (keputusan saya, boleh dibuang): "thump" halus di tiap transisi bab, memakai cara `scripts/gen_audio.py` yang sudah ada, dengan durasi dijadikan parameter (sekarang hardcode `DUR = 22`).

## 6. Bahasa visual & motion

- **Motif "collapse":** transisi antarbab = panggung UI memampat jadi satu garis horizontal tipis lalu mengembang jadi bab berikutnya. Ini konsep merek yang dijadikan gerak.
- **Teks kinetik:** judul bab muncul per kata (slide-up dari mask, stagger ±3 frame, spring). Nomor bab mono `01`…`08` + garis progres tipis.
- **Kamera:** tilt 3D halus + zoom ke elemen aktif (URL bar, chip, handle trim). UI tidak pernah tampil sekecil video lama: elemen aktif minimal ±35% lebar kanvas.
- **Interaksi:** kursor dengan click ripple, tombol scale saat ditekan, keycap `I` / `O` muncul saat set in/out, chip format "pop" saat terpilih, progress bar hidup.
- **Latar:** `LatticeBg` yang ada; kecepatan naik saat job berjalan.
- Semua easing dari `spring()` / `Easing.inOut(cubic)`; tanpa animasi linear kecuali progress bar.

Sketsa layout:

```
16:9 (1920×1080)                       9:16 (1080×1920)
┌──────────────────────────────────┐   ┌──────────────────┐
│ 03 ─────                         │   │  (safe top 220)  │
│                 ┌──────────────┐ │   │ 03 ───           │
│ Audio,          │  UI fokus    │ │   │ Audio,           │
│ your way.       │  (besar)     │ │   │ your way.        │
│                 │              │ │   │ ┌──────────────┐ │
│ MP3 up to 320   └──────────────┘ │   │ │  UI fokus    │ │
│ kbps · FLAC ·                    │   │ │              │ │
│ WAV · cover art                  │   │ └──────────────┘ │
└──────────────────────────────────┘   │ (safe bottom/    │
 teks kiri ±40% · UI kanan ±60%        │  kanan: kosong)  │
                                       └──────────────────┘
```

Safe zone 9:16: teks dan UI penting di dalam x 60–960, y 220–1500 (bawah dan kanan dipakai UI TikTok/Reels).

## 7. Storyboard master 16:9 (60 dtk)

| Waktu | Bab | Yang terjadi di layar | Teks narasi (EN) |
|---|---|---|---|
| 0.0–2.5 | Hook | Tiga kartu "masalah" generik (bukan situs nyata) menumpuk cepat: banner iklan, tombol download palsu berkedip, file `.mp4` dengan ikon "can't play". Lalu semuanya memampat ke satu titik. | "Ad-filled converters." "Fake download buttons." "Files your phone can't play." |
| 2.5–6.0 | Reveal | Titik mengembang jadi logo `CollapseMark`, wordmark, tagline. Musik masuk penuh. | **Collapse** · "Drop a link. Collapse the stream." · "Self-hosted · One Docker container · Zero ads" |
| 6.0–12.0 | 01 Paste | URL bar besar; chip clipboard terbang masuk, link terketik, tekan Inspect, skeleton shimmer, kartu media tersusun (thumbnail, judul, chip `1920×1080 · 60fps`). | "Paste any link." · "YouTube, TikTok, Instagram, X — anything yt-dlp supports." |
| 12.0–18.5 | 02 Video | Chip format; `MP4 Universal` terpilih (badge Compatible), readout `H.264 + AAC`; baris perangkat (iPhone, Android, WhatsApp, editor) dapat centang satu per satu; tangga resolusi 360p → 2160p. | "Plays everywhere." · "MP4 Universal: H.264 + AAC for iPhone, Android, WhatsApp and editors. Up to 4K." |
| 18.5–25.0 | 03 Audio | Pill tab geser ke Audio; chip MP3 128/192/320, M4A, OPUS, FLAC, WAV masuk; waveform bergerak; toggle "Embed title, artist & cover art" menyala, kartu cover art masuk ke ikon file MP3. | "Audio, your way." · "MP3 up to 320 kbps, M4A, OPUS, FLAC, WAV — with title, artist & cover art." |
| 25.0–33.5 | 04 Trim | Player besar memutar klip asli (`lofi_clip.mp4`); handle in digeser + keycap `I`, handle out + keycap `O`, indikator Loop, tombol ±0.5s, readout waktu berubah. | "Cut exactly what you need." · "Synced preview. Set in [I], set out [O]. ±0.5s precision." |
| 33.5–38.0 | 05 Thumbnail | Tab Thumbnail; thumbnail HD melompat keluar dari kartu memenuhi panggung; toggle JPG → PNG → WebP dengan ukuran file berganti. | "Thumbnails in HD." · "JPG, PNG or WebP — instantly." |
| 38.0–45.0 | 06 Queue | Tekan "Collapse & queue"; 3 kartu job bertumpuk dengan progress live (Downloading → Encoding → Ready); satu gagal → Retry → sukses; chip "Expires in 5h 59m". | "Queue it. Watch it live." · "Parallel jobs, live progress, 1-click retry. Files auto-clean after 1, 6 or 24 h." |
| 45.0–51.0 | 07 Phone | HP meluncur masuk; alamat `http://192.168.1.42:8080`; lock screen "Private instance" → unlock; tap Download, file tersimpan. | "Straight to your phone." · "Open it over your Wi-Fi. Optional password. Resumable downloads." |
| 51.0–55.5 | 08 Engine | Kartu Settings: versi yt-dlp, `7d: 142/145 ok · healthy`; tekan "Update yt-dlp", versi naik, tombol Rollback muncul. | "Keeps itself working." · "Local 7-day engine health. 1-click yt-dlp update & rollback." |
| 55.5–60.0 | Outro | Burst angka "1 container · 0 ads · 0 cloud"; `docker compose up -d --build` terketik; URL GitHub; kredit musik. | "One container. Zero ads. Zero cloud." · `github.com/LyKhan77/Collapse` · "Music: Frame — KV (Audio Library Release)" |

Batas waktu di atas target kasar; tiap transisi di-snap ke onset musik terdekat (±0.3 dtk).

## 8. Storyboard cutdown 9:16 (30 dtk)

Scene yang sama, dipercepat dan di-layout vertikal:

| Waktu | Bab |
|---|---|
| 0.0–2.5 | Hook |
| 2.5–5.0 | Reveal |
| 5.0–8.5 | 01 Paste |
| 8.5–13.0 | 02 Video (MP4 Universal) |
| 13.0–17.5 | 03 Audio |
| 17.5–23.0 | 04 Trim |
| 23.0–27.0 | 07 Phone |
| 27.0–30.0 | Outro |

Teks narasi: hanya judul bab + satu baris pendek (subteks master dipangkas).

## 9. README hero

GitHub tidak memutar `.mp4` yang ditaut relatif ke repo secara inline; video inline butuh upload drag-drop di editor web GitHub (URL `user-attachments`).

- **GIF hero:** komposisi `PromoGif`, ±12 dtk loop (Paste → Trim → Queue → Phone, versi singkat), lebar 960 px, target ≤10 MB, menggantikan `docs/assets/demo.gif`. *(Keputusan saya: GIF tutorial lama diganti karena alurnya sudah tercakup; komposisi `ReadmeTutorial` tetap di kode.)*
- **Video penuh:** langkah manual pengguna — drag `collapse-promo-16x9.mp4` ke editor README di GitHub web agar terputar inline.

## 10. Deliverables

- Komposisi baru di `demo/src/Root.tsx`: `Promo16x9` (3600 frame), `Promo9x16` (1800 frame), `PromoGif`.
- Script render di `demo/package.json`: `render:promo16x9`, `render:promo9x16`, `render:gif`.
- Output: `demo/out/collapse-promo-16x9.mp4`, `demo/out/collapse-promo-9x16.mp4`, `docs/assets/demo.gif`.
- Potongan musik `demo/public/lofi_master60.wav`, `lofi_cut30.wav` (untracked).
- Dokumen diperbarui: `README.md` (bagian render demo + GIF), `CHANGELOG.md`.
- Perbaikan kecil: `AGENTS.md` menyebut "5-minute TTL" — yang benar TTL 1/6/24 jam (default 6) dan janitor tiap 5 menit.

## 11. Diserahkan ke builder

- Struktur file scene (mis. `src/promo/scenes/*.tsx`) dan cara scene menerima durasi berbeda untuk master vs cutdown (mis. prop `dur` dan beat sebagai fraksi durasi).
- Komponen UI fokus baru vs memecah `MockAppWindow`; yang penting UI konsisten dengan token di atas.
- Ikon perangkat/file (SVG inline sederhana, monokrom). *(Keputusan saya: tanpa logo merek Apple/Android/WhatsApp — glyph generik + label teks.)*
- GIF: fps rendah (mis. 15) dan palet ffmpeg (`palettegen`/`paletteuse`) agar ≤10 MB.
- Daftar onset musik dan snapping transisi.
- Verifikasi: render `--frames` sampel per bab, contact sheet, cek safe zone 9:16, cek ukuran GIF.
