# TODO — Alur Kerja Implementasi Fotzet

**Proyek:** Fotzet — Football Club & Tactical Planner
**Tujuan:** Dokumen kerja untuk melacak progres implementasi berdasarkan roadmap PRD.
**Rujukan:** `docs/PRD.md` (kebutuhan & roadmap), `docs/DESIGN.md` (UI/UX), `docs/ARCHITECTURE.md` (arsitektur & database).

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
- [ ] Pengelolaan profil akun dan kredensial (password hash)

### UI Foundation

- [x] Setup Tailwind CSS + shadcn/ui di `apps/web` — shadcn base-nova (Base UI): button, card, badge, input, label, avatar, dropdown-menu, separator, breadcrumb, skeleton
- [x] Buat design tokens terpusat: colors, typography, radius, spacing, shadows, transitions, z-index (DESIGN.md §2, §12) — `app/globals.css`: palet Fotzet dark-only, radius 12/16/20, `text-page/section/card-title`, `shadow-elevated/modal`, `ease-fotzet`, skala `--z-*`
- [x] Buat komponen dasar: `AppSidebar`, `AppTopbar`, `PageHeader`, `Breadcrumb` — plus `StatCard`, `EmptyState`, `UserContext` (DESIGN.md §6)
- [x] Struktur navigasi: Global Workspace (Dashboard, Clubs) + area Club Workspace (DESIGN.md §4) — label segmen Club Workspace siap; section dirender saat ada klub aktif (Phase 2)
- [x] Setup layout shell: sidebar 248px (collapse 76px), topbar 68px, main content padding 28–32px — route group `(dashboard)`, sidebar sticky + collapse, topbar breadcrumb + menu akun

### Dashboard & API Foundation

- [x] Halaman Dashboard dengan struktur section (DESIGN.md §5.1) — data dummy/empty state dulu — welcome, Overview Statistics (4×0), My Clubs + Recent Activity empty state
- [ ] Konvensi API: prefix `/api/v1`, response JSON konsisten, HTTP status yang tepat
- [ ] Setup validasi backend (attribute `#[validate(...)]`) dan OpenAPI dasar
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

- [ ] Definisikan kontrak JSONB dokumen taktik (`schemaVersion: 1`) sesuai ARCHITECTURE.md §6.1 — metadata, pitch, lineup.snapshot, ball, players, movements, annotations, instructions, animationSteps
- [ ] Migration tabel `tactics`, `tactical_scenarios`, `tactical_documents`
- [ ] Model + relasi: clubs → tactics → tactical_scenarios → tactical_documents (1:1)
- [ ] CRUD taktik + duplicate + kategori custom + deskripsi
- [ ] CRUD skenario (nama, urutan, duplicate, delete)
- [ ] Endpoint dokumen: `GET/PUT /api/v1/scenarios/{scenario}/document`
- [ ] Validasi struktur dokumen di backend (skema terdefinisi) + ownership check
- [ ] Simpan via database transaction
- [ ] Optimistic locking sederhana (`updated_at` / version counter)
- [ ] **Pastikan:** snapshot lineup tersimpan di dokumen — perubahan template formasi tidak mengubah taktik tersimpan (acceptance criteria #13)

### Frontend — Tactical Workspace

- [ ] Halaman Tactical library: card (nama, formasi, deskripsi, jumlah skenario, last updated) + create/search/filter/duplicate/edit/delete (DESIGN.md §5.6)
- [ ] Layout workspace: top toolbar + tactical board (porsi terbesar) + side panel + area timeline (opsional) (DESIGN.md §5.7)
- [ ] State management taktik terpisah: local working state, dirty flag, save manual — jangan kirim ke backend tiap drag (ARCHITECTURE.md §3.2)
- [ ] Player markers: drag posisi awal/tujuan, selected state, label nama opsional
- [ ] Ball control: toggle visibilitas On/Off, geser posisi, titik awal/tujuan — posisi terakhir tetap disimpan saat nonaktif
- [ ] Drawing tools: movement arrow, passing line, dashed line, zone highlight, target marker, annotation
- [ ] Instructions panel: tambah/edit instruksi manual per pemain/objek (label bebas: pressing, overlap, counter, custom, dst.)
- [ ] Side panel: selected player, instructions, annotations, scenario list, ball/movement settings
- [ ] Legend untuk garis dan marker
- [ ] Scenario management: buat, gandakan, rename, hapus, pindah scenario
- [ ] Serialisasi dokumen (koordinat relatif 0–100) → validasi Zod → PUT ke backend
- [ ] Unsaved changes guard saat meninggalkan workspace
- [ ] Konversi koordinat relatif ↔ pixel di frontend

### Verifikasi MVP

- [ ] Uji acceptance criteria MVP (PRD.md §10) — daftar 14 poin
- [ ] Uji: simpan dokumen → buka kembali → konfigurasi tidak hilang
- [ ] Uji: edit formasi template → taktik tersimpan tidak berubah

---

## Pasca-MVP (ringkas)

### Phase 6 — Tactical Engine (Rust)

- [ ] Implementasi Rust engine: geometry, movement classification, spatial analysis, tactical interpretation; endpoint `POST /api/v1/analyze`; integrasi dari Laravel Rust (panggilan internal/service client) + hasil review/edit pengguna.

### Phase 7 — Animation & Presentation

- [ ] Animation timeline (urutan, durasi, jeda), playback controls, presentation mode fullscreen, deskripsi taktik per tahap — playback murni frontend (Motion), tanpa Rust.

### Phase 8 — Finalization

- [ ] Data export (JSON/CSV/PDF), backup & restore, optimasi performa, security testing, integration testing, UAT, deployment (Docker opsional saat ini tidak dipakai — deployment lokal/penyedia hosting nanti).

---

## Aturan Main

1. Fase diurutkan; satu fase diselesaikan (termasuk verifikasi) sebelum lanjut.
2. `PRD.md`, `DESIGN.md`, `ARCHITECTURE.md` adalah rujukan utama — selisih implementasi harus diperbarui ke dokumen tersebut.
3. Keputusan baru yang mengubah arsitektur/desain dicatat ke dokumen terkait, bukan hanya di TODO.
4. Checklist ini hidup — boleh dipecah/ditambah task selama urutan fase terjaga.
