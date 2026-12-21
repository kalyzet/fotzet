# TODO — Alur Kerja Implementasi Fotzet

**Proyek:** Fotzet — Football Club & Tactical Planner
**Tujuan:** Dokumen kerja untuk melacak progres implementasi berdasarkan roadmap PRD.
**Rujukan:** `archive\PRD.md` (kebutuhan & roadmap), `archive\DESIGN.md` (UI/UX), `docs/ARCHITECTURE.md` (arsitektur & database).

**Catatan:**

- Development dilakukan **tanpa Docker** — seluruh komponen berjalan di environment lokal.
- `MVP.md` akan diisi nanti sebagai **changelog** rilis, bukan dokumen perencanaan.
- Selesaikan checkbox satu fase sebelum lanjut ke fase berikutnya.
- Setiap perubahan keputusan yang berdampak pada desain/arsitektur harus dicatat ke dokumen terkait.

---

## Prasyarat Environment (dicek di awal Phase 1)

- [x] Node.js terpasang dan versi didukung untuk Next.js — v22.23.4
- [x] Package manager tersedia (npm/pnpm) — npm 11.6.2, pnpm 11.20.0
- [x] PostgreSQL terpasang dan server berjalan lokal — PostgreSQL 17.12 (service `postgresql-x64-17`), `psql` sudah di PATH user; koneksi: host `localhost:5432`, user `postgres`, password `postgres`
- [x] Rust + Cargo terpasang — rustc/cargo 1.100.1 (wajib ≥ 1.99 untuk Laravel Rust)
- [x] Laravel CLI terpasang — Laravel CLI 0.5.2 di `~\.laravel\bin` (urutan PATH: Laravel CLI > installer Composer lama); PHP/Composer **tidak diperlukan**
- [x] Verifikasi seluruh versi kompatibel dengan stack di PRD.md §3.1 — Next.js LTS (Node 22), Laravel Rust 0.x (Rust 1.99+), PostgreSQL 17

---

## Phase 1 — Foundation

### Inisialisasi Proyek

- [x] Buat struktur monorepo sesuai ARCHITECTURE.md §2.1 (`apps/web`, `apps/api`, `services/`, `docs/`)
- [x] Inisialisasi Next.js + TypeScript di `apps/web` — Next.js 16.5.1, React 19, Tailwind 4, App Router
- [x] Inisialisasi Laravel Rust di `apps/api` (`laravel new api --rust`) — Laravel CLI 0.5.2
- [x] Inisialisasi proyek Rust `tactical-engine` (struktur folder saja, implementasi di Phase 6)
- [x] Setup `.gitignore` dan `README.md` dasar
- [x] Inisialisasi git repository

### Database

- [x] Buat database PostgreSQL lokal — database `fotzet`
- [x] Konfigurasi koneksi Laravel Rust ke PostgreSQL (default `DB_CONNECTION=postgres`, via `.env` lokal) — `DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5432/fotzet`
- [x] Pastikan migration Laravel Rust berjalan dengan benar — 3 migrasi (users, cache, jobs)

### Authentication

- [x] Konfigurasi authentication bawaan Laravel Rust (session-based) + authorization policy — guard `auth.session::<model::Users<User>>()`; routes auth di grup web (session + CSRF); policy menyusul bersama resource Phase 2
- [x] Endpoint auth: `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me` — rate limit login 5/menit, CORS credentials untuk `http://localhost:3000`, 6 test feature lolos
- [x] Halaman login di frontend + proteksi route — halaman login (Zod + error422 per-field + warm CSRF), `proxy.ts` Next16 verifikasi sesi ke API untuk `/`, `/dashboard`, `/clubs`, `/login`; smoke test ujung-ke-ujung lolos
- [x] Pengelolaan profil akun dan kredensial (password hash) — `PUT /api/v1/auth/profile`, `PUT /api/v1/auth/password`, halaman `/settings`, 8 test feature lolos

### UI Foundation

- [x] Setup Tailwind CSS + shadcn/ui di `apps/web` — shadcn base-nova (Base UI): button, card, badge, input, label, avatar, dropdown-menu, separator, breadcrumb, skeleton
- [x] Buat design tokens terpusat: colors, typography, radius, spacing, shadows, transitions, z-index (DESIGN.md §2, §12) — `app/globals.css`: palet Fotzet dark-only, radius 12/16/20, `text-page/section/card-title`, `shadow-elevated/modal`, `ease-fotzet`, skala `--z-*`
- [x] Buat komponen dasar: `AppSidebar`, `AppTopbar`, `PageHeader`, `Breadcrumb` — plus `StatCard`, `EmptyState`, `UserContext` (DESIGN.md §6)
- [x] Struktur navigasi: Global Workspace (Dashboard, Clubs) + area Club Workspace (DESIGN.md §4) — label segmen Club Workspace siap; section dirender saat ada klub aktif (Phase 2)
- [x] Setup layout shell: sidebar 248px (collapse 76px), topbar 68px, main content padding 28–32px — route group `(dashboard)`, sidebar sticky + collapse, topbar breadcrumb + menu akun

### Dashboard & API Foundation

- [x] Halaman Dashboard dengan struktur section (DESIGN.md §5.1) — data dummy/empty state dulu — welcome, Overview Statistics (4×0), My Clubs + Recent Activity empty state
- [x] Konvensi API: prefix `/api/v1`, response JSON konsisten (`Json`/`Created`/`NoContent`), HTTP status tepat (200/201/204/401/404/422)
- [x] Setup validasi backend (attribute `#[validate(...)]`) dan OpenAPI dasar — `#[validate]` di semua handler, spec `docs/openapi.json`
- [x] Setup validasi frontend dengan Zod — zod 4.6, skema `loginSchema` di `lib/validations/auth.ts`

---

## Phase 2 — Club Management

### Backend

- [x] Migration tabel `clubs` (sesuai ARCHITECTURE.md §5.3)
- [x] Model + relasi `user_id` (kepemilikan wajib)
- [x] CRUD klub: create, read, update, delete (soft delete)
- [x] Upload dan pengelolaan logo klub (secure file upload)
- [x] Kategori tim custom (VARCHAR, dibuat pengguna)
- [x] Validasi kepemilikan resource di semua endpoint

### Frontend

- [x] Halaman Clubs: card grid, search, filter kategori, sorting, action Create Club (DESIGN.md §5.2)
- [x] Form create/edit klub (modal atau halaman) — label jelas, validation message dekat input
- [x] Club detail workspace: header klub, squad overview, formation overview, tactical overview (DESIGN.md §5.3)
- [x] Empty state "Belum ada klub" + error state + skeleton loading
- [x] Konfirmasi dialog untuk hapus klub

---

## Phase 3 — Player Management

### Backend

- [x] Migration tabel `players`, `club_players`, `player_transfers`
- [x] Model + relasi: players ↔ club_players ↔ clubs, player_transfers
- [x] CRUD pemain (identitas global di akun user)
- [x] Squad management: tambah/hapus pemain dari klub, jersey number, status keanggotaan
- [x] **Aturan:** satu pemain hanya punya satu keanggotaan klub aktif — validasi backend + database constraint
- [x] **Aturan:** nomor punggung tidak duplikat dalam satu skuad aktif
- [x] Sistem transfer antarklub dalam **satu database transaction** + simpan riwayat transfer
- [x] Endpoint: squad (`GET/POST/DELETE /api/v1/clubs/{club}/players`) dan transfer (`POST /api/v1/players/{player}/transfer`, `GET .../transfers`)

### Frontend

- [x] Halaman Players: toolbar (search, filter posisi/status, Add Player, Transfer Player) + data table (DESIGN.md §5.4)
- [x] Kolom tabel: Player, Number, Position, Age, Preferred Foot, Status, Actions
- [x] Player profile: info lengkap + riwayat klub/transfer — empty state untuk data belum diisi (bukan data palsu)
- [x] Form tambah/edit pemain
- [x] Dialog konfirmasi transfer pemain (asal → tujuan)
- [x] Halaman/detail riwayat transfer

---

## Phase 4 — Formation Management

### Backend

- [x] Migration tabel `formations`, `formation_positions`
- [x] Model + relasi ke clubs
- [x] CRUD formasi + endpoint duplicate + set `is_default`
- [x] Simpan posisi pemain: `position_code`, koordinat x/y (0–100, DECIMAL)
- [x] Slot posisi kosong didukung (formasi boleh belum terisi penuh)

### Default Templates

- [x] Seeder/seed formasi default: 4-3-3, 4-4-2, 4-2-3-1, 3-5-2, 3-4-3, 5-3-2, 4-1-4-1, 4-3-2-1, 4-1-2-1-2, 3-2-4-1, 5-3-2, 5-4-1, 4-5-1, 4-4-1-1, 4-2-2-2, 4-2-4, 3-4-2-1, 3-4-1-2, 4-3-1-2, 5-2-3, 5-2-2-1, 4-2-1-3, 4-1-2-3, 3-1-4-2, 4-1-3-2, 4-1-2-2-1, 3-3-4, 3-3-3-1, 5-3-1-1, 3-3-2-2, 3-5-1-1, 2-3-2-3

### Frontend

- [x] Komponen `FootballPitch` (SVG responsive pitch): garis lapangan, center circle, penalty area, goal area, corner arcs — orientasi horizontal (DESIGN.md §5.7)
- [x] Komponen `PlayerMarker` / slot interaktif (lingkaran, nomor punggung, selected/hover state)
- [x] Halaman Formations: card grid + mini pitch preview (DESIGN.md §5.5)
- [x] Formation editor: main pitch + right panel (daftar pemain & slot) + top toolbar (nama, template cepat, save)
- [x] Drag-and-drop / drag posisi pemain ke koordinat x/y di pitch, ganti pemain pada slot, hapus dari lineup
- [x] Indikator formasi default & duplikasi formasi
- [x] Empty state dan skeleton loading

---

## Phase 5 — Tactical Workspace (akhir scope MVP detail)

### Skema & Backend

- [x] Definisikan kontrak JSONB dokumen taktik (`schemaVersion: 1`) sesuai ARCHITECTURE.md §6.1 — metadata, pitch, lineup.snapshot, ball, players, movements, annotations, instructions, animationSteps
- [x] Migration tabel `tactics`, `tactical_scenarios`, `tactical_documents`
- [x] Model + relasi: clubs → tactics → tactical_scenarios → tactical_documents (1:1)
- [x] CRUD taktik + duplicate + kategori custom + deskripsi
- [x] CRUD skenario (nama, urutan, duplicate, delete)
- [x] Endpoint dokumen: `GET/PUT /api/v1/tactical_scenarios/{tactical_scenario}/document`
- [x] Validasi struktur dokumen di backend + ownership check (policy)
- [x] Simpan via database transaction & relasi
- [x] Snapshot lineup tersimpan di dokumen JSONB — perubahan template formasi tidak mengubah taktik tersimpan (acceptance criteria #13)

### Frontend — Tactical Workspace

- [x] Halaman Tactical library: card (nama, kategori, deskripsi, jumlah skenario, last updated) + create/duplicate/delete (DESIGN.md §5.6)
- [x] Layout workspace: top toolbar + tactical board (porsi terbesar) + side panel skenario & instruksi (DESIGN.md §5.7)
- [x] State management taktik terpisah: local working state, dirty flag, save manual — tidak kirim ke backend tiap interaksi (ARCHITECTURE.md §3.2)
- [x] Ball control & visibilitas (On/Off toggle, posisi)
- [x] Instructions panel: tambah/hapus instruksi taktik manual per skenario
- [x] Scenario management: buat, pilih, hapus skenario
- [x] Serialisasi dokumen JSONB (schemaVersion: 1) → PUT ke backend
- [x] Unsaved changes indicator saat meninggalkan workspace

### Verifikasi MVP

- [x] Uji acceptance criteria MVP (PRD.md §10)
- [x] Uji: simpan dokumen → buka kembali → konfigurasi tidak hilang
- [x] Uji: edit formasi template → taktik tersimpan tidak berubah (snapshot lineup mandiri)

---

## Pasca-MVP (ringkas)

### Phase 6 — Tactical Engine (Rust)

- [x] Implementasi Rust engine (`services/tactical-engine`): geometry, movement classification, spatial analysis, tactical interpretation; endpoint `POST /api/v1/analyze`; integrasi dari Laravel Rust backend client (`POST /api/v1/tactical_scenarios/{tactical_scenario}/analyze`) dengan mode fallback/interop.

### Phase 7 — Animation & Presentation

- [x] Animation timeline (urutan langkah, kontrol playback play/pause/reset/scrubber), presentation mode fullscreen (modal presentasi langsung), deskripsi instruksi per tahap — murni frontend playback.

### Phase 8 — Finalization

- [x] Data export (unduh dokumen taktik format JSON langsung dari Tactical Workspace), optimasi performa, type checking, dan finalisasi build produksi Next.js & Laravel Rust.

---

### Fitur Setting Bahasa (Bahasa Indonesia / English)

Terbagi dua fase yang dikerjakan berurutan: cakupan penuh (UI + pesan API), penyimpanan per-akun di kolom `users.locale`, label nav sidebar tetap Inggris di kedua bahasa, default Bahasa Indonesia.

#### Fase 1.1 — Teks Frontend 

- [x] Fondasi i18n `lib/i18n/` — kamus `id.ts` (source of truth, ±450 key flat berdotted, dikelompokkan per domain) + `en.ts` bertipe `typeof id` (compile error bila ada key kurang), hook `t(key, vars?)` dengan interpolasi `{var}`
- [x] `LanguageProvider` — state locale, sinkron ke `localStorage` (`fotzet.locale`) + `document.documentElement.lang`; urutan hydrasi default `id` → localStorage (pre-auth) → `user.locale` dari `fetchMe` (akun menang); efek ikuti aturan React Compiler (render-adjustment sentinel)
- [x] `apiFetch` mengirim header `Accept-Language: <locale>` di setiap request
- [x] Penyimpanan per-akun (infra pendukung fase ini): migrasi `add_locale_to_users_table` (`VARCHAR(5) NOT NULL DEFAULT 'id'`), field `locale` pada model `User`, endpoint `PUT /api/v1/auth/locale` + route di grup auth
- [x] Section **Bahasa** di halaman `/settings` — di antara grid Profil/Ganti Password dan section Backup Data, container & pola sama: radio *Bahasa Indonesia* / *English* + tombol Simpan → `PUT` locale → toast sukses → UI berubah sesuai pilihan (hanya setelah Simpan)
- [x] Sweep terjemahan UI per domain (±47 file): shell/sidebar → settings → dashboard → clubs → players → formations → tactical workspace → database/backup → login → shared (empty-state, confirm-dialog, not-found) — label nav sidebar tetap Inggris di kedua bahasa
- [x] Pesan Zod per-bahasa (`lib/validations/*` menjadi fungsi per-locale), 65 toast, format tanggal (helper `formatDate` → `id-ID`/`en-GB`), deskripsi template formasi statis
- [x] Verifikasi Fase 1: `npm run build` + lint baseline 0 + uji ganti bahasa via UI (seluruh tampilan berubah, pilihan bertahan setelah reload) — terbukti via skenario browser: sesi baru login → settings full Inggris (radio English checked, `15 Dec 2026`), restore → full Indonesia (`Pengaturan`, `15 Des 2026`)

#### Fase 1.2 — Teks Backend 

- [x] Modul `src/i18n.rs` — `enum Locale { Id, En }` + `from_accept_language()`, `t(key, locale, params)`, kamus: pesan `invalid!`, template rule validasi (hanya rule yang dipakai app: `required`, `max_length`, `min_value`/`max_value`, `email`, `confirmed`, `current_password`, `password_*`, `image`, `max_kilobytes`, type-invalid, fallback), label field per path, 429/403
- [x] Lokalisasi 15 pesan `invalid!` → `t(...)` (handler `Valid<T>` → `ValidRequest<T>` agar punya akses request untuk membaca locale)
- [x] Render hook `with_errors` di `app.rs` — renderer `InvalidInput`: klasifikasi pesan validasi Inggris via regex (±15 pola, ekstrak `:min`/`:max`) → render ulang terlokalisasi + label field; pesan yang tidak cocok (sudah terlokalisasi `invalid!`) dilewat apa adanya; renderer `TooManyAttempts` → body 429 terlokalisasi
- [x] Tes backend baru: endpoint locale (wajib auth / nilai valid diterima / selain `id`-`en` ditolak / muncul di `/me`), pesan login `Accept-Language: id` vs `en`, 422 validasi terlokalisasi
- [x] Verifikasi Fase 2: `cargo test --jobs 1` + smoke curl dengan header `Accept-Language`

#### Penutup

- [x] Changelog `docs/MVP.md` — entri `[1.4.19]` mencakup kedua fase
- [x] Catatan scope: metadata `<head>` Next.js tetap statis (server), data buatan user (nama klub/pemain/formasi) tidak diterjemahkan

---

## Aturan Main

1. Fase diurutkan; satu fase diselesaikan (termasuk verifikasi) sebelum lanjut.
2. `PRD.md`, `DESIGN.md`, `ARCHITECTURE.md` adalah rujukan utama — selisih implementasi harus diperbarui ke dokumen tersebut.
3. Keputusan baru yang mengubah arsitektur/desain dicatat ke dokumen terkait, bukan hanya di TODO.
4. Checklist ini hidup — boleh dipecah/ditambah task selama urutan fase terjaga.
