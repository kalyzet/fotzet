# MVP Release Changelog — Fotzet

Dokumen ini mencatat riwayat rilis dan perubahan (changelog) untuk MVP (Minimum Viable Product) Fotzet.

## [1.1.0] — 2026-12-12

### Added
- **Profile Management** — `PUT /api/v1/auth/profile` (update name & email), `PUT /api/v1/auth/password` (change password with `current_password` + `confirmed` validation), halaman `/settings` dengan form profil & ganti password, link "Pengaturan" di dropdown menu topbar.
- **API Conventions** — Prefix `/api/v1` konsisten di semua endpoint, response JSON seragam (`Json`/`Created`/`NoContent`), HTTP status codes tepat (200/201/204/401/404/422).
- **OpenAPI Spec** — `docs/openapi.json` mendokumentasikan seluruh endpoint API (Auth, Profile, Clubs, Players, Squads, Transfers, Formations, Tactics).
- **Backend Validation** — Attribute `#[validate(...)]` diterapkan di semua input struct handler (required, email, max_length, min_value, current_password, password, confirmed).

### Tests
- 8 test feature baru untuk profile & password (`apps/api/tests/profile.rs`): update profil, validasi email, ganti password, tolak password salah/pendek/tidak cocok.

## [1.0.0] — 2026-12-12 (MVP Release)

### Ringkasan Fitur & Modul
- **Phase 1 (Foundation):** Setup monorepo (`apps/web`, `apps/api`, `services/`), Next.js 16 + TypeScript + Tailwind CSS 4 + shadcn/ui, Laravel Rust backend, PostgreSQL, autentikasi session-based, dan layout shell dashboard.
- **Phase 2 (Club Management):** CRUD klub, upload logo klub (secure storage), kategori tim custom, dan workspace klub.
- **Phase 3 (Player Management):** Manajemen skuad pemain, validasi aturan bisnis (1 keanggotaan klub aktif, nomor punggung unik per skuad), sistem transfer antarklub dalam transaksi database tunggal, profil pemain, dan riwayat transfer.
- **Phase 4 (Formation Management):** 32 template formasi default (4-3-3, 4-4-2, 4-2-3-1, dll.), komponen lapangan sepak bola interaktif (`FootballPitch`), editor posisi pemain, penugasan pemain skuad ke slot formasi, dan manajemen formasi default klub.
- **Phase 5 (Tactical Workspace):** Skema dokumen taktik JSONB (`schemaVersion: 1`), tabel relasional `tactics`, `tactical_scenarios`, `tactical_documents`, editor taktik multi-skenario, instruksi taktik, dan penyimpanan snapshot lineup mandiri.
- **Phase 6 (Tactical Engine - Rust):** Layanan Axum microservice terdedikasi (`services/tactical-engine`) untuk analisis spasial dan interpretasi taktik (`POST /api/v1/analyze`), terintegrasi melalui HTTP client di Laravel Rust.
- **Phase 7 (Animation & Presentation):** Kontrol playback timeline animasi skenario (play/pause/reset/scrubber) dan mode presentasi layar penuh (Fullscreen Presentation Mode) untuk instruksi taktik di hadapan pemain.
- **Phase 8 (Finalization):** Ekspor dokumen taktik ke format JSON (`Export JSON`), pengujian menyeluruh (backend Rust test suite & frontend Next.js production build), serta finalisasi dokumentasi.
