# Changelog

All notable changes to **Collapse** are documented in this file.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.1.0] - 2026-12-15
### Added
- Backend FastAPI scaffold (`backend/app/config.py`, `db.py`, `security.py`, `routes/auth.py`, `main.py`) with SQLite WAL persistence, SSRF DNS guard, filename sanitizer, and HMAC-SHA256 session cookie auth (`APP_PASSWORD`).
- Minimal `/api/health` auth-aware status + LAN IP startup discovery banner (`0.0.0.0:8080`).
- Dark Monochrome React/Vite shell (`theme.css`, SVG sprite + Collapse architectural `C` logo, `BackgroundField` Gravitational Compression Lattice, `Header`, `LockScreen`).
- Unit & API tests (`test_config.py`, `test_db.py`, `test_security.py`, `test_api.py`).
