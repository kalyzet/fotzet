<div align="center">
  <img src="assets/icon.png" alt="Fotzet Logo" width="120" height="120" />
  
  # Fotzet
  
  ### Football Club & Tactical Planner
  
  Aplikasi web modern untuk perencanaan taktik sepak bola — kelola klub, pemain, formasi, dan susunan taktik di atas tactical board interaktif.
  
  [![License](https://img.shields.io/badge/License-PolyForm_Noncommercial-blue.svg)](LICENSE)
  [![Next.js](https://img.shields.io/badge/Next.js-16.5-black?logo=next.js)](https://nextjs.org/)
  [![Laravel Rust](https://img.shields.io/badge/Laravel_Rust-0.3-red?logo=rust)](https://github.com/laravel/rust)
  [![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-336791?logo=postgresql)](https://www.postgresql.org/)
  
  [Dokumentasi](#dokumentasi) • [Fitur](#fitur-utama) • [Instalasi](#instalasi--development) • [Arsitektur](#arsitektur-sistem) • [Lisensi](#lisensi)
  
</div>

## 🎯 Tentang Fotzet

**Fotzet** adalah aplikasi web perencanaan taktik sepak bola yang dirancang untuk membantu pelatih dalam:

- **Mengelola Klub** — Organisasi multi-klub dalam satu akun dengan sistem kategorisasi fleksibel
- **Mengatur Pemain** — Manajemen roster pemain, transfer antarklub, dan tracking riwayat keanggotaan
- **Menyusun Formasi** — Editor visual untuk membuat dan menyimpan berbagai formasi tim dengan drag-and-drop
- **Merancang Taktik** — Tactical workspace interaktif untuk visualisasi strategi permainan, pergerakan pemain, dan instruksi taktis
- **Mempresentasikan Strategi** — Mode presentasi fullscreen dengan playback animasi untuk komunikasi taktik kepada tim

Aplikasi ini **bukan** game simulasi sepak bola seperti Football Manager, melainkan **alat bantu profesional** bagi pelatih untuk mengorganisasi tim, menuangkan pemikiran taktis, dan menyampaikan strategi permainan secara sistematis dan visual.

### Filosofi Desain

> "Ruang kerja modern milik seorang pelatih sepak bola, tempat seluruh informasi klub dapat dikelola dan setiap ide taktik dapat divisualisasikan dengan jelas."

Fotzet menggunakan pendekatan **Modern Dark Sports Management Workspace** dengan antarmuka dark theme yang nyaman untuk sesi perencanaan panjang, desain rounded yang soft, dan pengalaman desktop-first yang memanfaatkan ruang layar secara optimal.

## ✨ Fitur Utama

### 🏆 Manajemen Klub
- **Multi-klub dalam satu akun** — Kelola beberapa tim dengan data terpisah
- **Kategorisasi fleksibel** — Senior, U-17, U-15, Akademi, atau kategori custom
- **Dashboard informatif** — Statistik klub, aktivitas terbaru, dan akses cepat
- **Profil klub lengkap** — Logo, deskripsi, negara, tahun berdiri

### 👥 Manajemen Pemain
- **Database pemain terpusat** — Profil lengkap dengan foto, posisi, atribut fisik
- **Squad management** — Nomor punggung, hierarki kapten (C, C1-C5)
- **Sistem transfer** — Transfer antarklub dengan riwayat perpindahan
- **Status Free Agent** — Kelola pemain yang tidak terikat klub
- **Pengelompokan otomatis** — Pemain dikelompokkan per klub atau Free Agent
- **Atribut custom** — Tambahkan data spesifik sesuai kebutuhan

### 📐 Editor Formasi
- **Template formasi** — 4-3-3, 4-4-2, 4-2-3-1, 3-5-2, dan lainnya
- **Custom formation editor** — Susun posisi pemain secara visual
- **Drag-and-drop pemain** — Seret dari squad list ke lapangan
- **Lapangan vertikal 2D** — Visualisasi lapangan sepak bola realistis dengan markup SVG
- **Swap pemain** — Tukar posisi atau kembalikan ke squad list
- **Multiple formations** — Simpan berbagai variasi formasi per klub

### ⚡ Tactical Workspace
- **Tactical board interaktif** — Lapangan vertikal dengan bidak pemain, lawan, dan bola
- **Sistem keyframe (Langkah)** — Hingga 10 frame snapshot per skenario taktik
- **Bidak pemain lengkap** — Avatar, nomor punggung, nama dengan marquee animation
- **Bidak lawan** — Tambahkan hingga 11 lawan dengan marker merah
- **Kontrol bola** — Toggle visibilitas, drag posisi bola
- **Multi-skenario** — Buat variasi strategi (Attacking, Build-up, High Press, dll.)
- **Instruksi taktik** — Tambahkan penjelasan manual per pemain atau objek
- **Animasi transisi** — Smooth transition 900ms antar langkah
- **Export JSON** — Simpan dokumen taktik untuk backup atau analisis

### 🎬 Mode Presentasi
- **Fullscreen presentation** — Overlay solid black menutupi sidebar dan UI
- **Real-time sync** — Bidak sinkron dengan workspace
- **Kontrol playback lengkap**:
  - Manual slide per langkah (◀ ▶)
  - Play/Pause dengan arah maju
  - Play mundur untuk review
  - Reset instan ke langkah pertama
- **Read-only view** — Tidak ada edit saat presentasi

### 🛠️ Fitur Tambahan
- **Database Browser** — Lihat tabel dan data database secara read-only
- **Backup/Restore** — Kelola backup data klub dan pemain
- **Search & Filter** — Cari pemain berdasarkan nama, posisi, status
- **Sorting fleksibel** — Urut pemain per nama atau umur
- **Responsive design** — Desktop-first dengan dukungan tablet dan mobile
- **Dark theme optimized** — Nyaman untuk penggunaan jangka panjang

## 🛠️ Teknologi

### Frontend
| Komponen | Teknologi | Versi | Keterangan |
|----------|-----------|-------|------------|
| Framework | **Next.js** | 16.5 | App Router, React 19.3 |
| Language | **TypeScript** | 5.x | Type-safe development |
| Styling | **Tailwind CSS** | 4.3 | Utility-first CSS |
| UI Components | **shadcn/ui + Base UI** | Latest | Accessible components |
| Canvas | **React Konva** | — | Tactical board rendering |
| Animation | **Motion** | — | UI transitions |
| Forms | **React Hook Form + Zod** | 7.93 / 4.6 | Validation |
| HTTP Client | **Axios** | 1.22 | API communication |

### Backend
| Komponen | Teknologi | Versi | Keterangan |
|----------|-----------|-------|------------|
| Framework | **Laravel Rust** | 0.3 | Axum + Tokio, one binary |
| Language | **Rust** | 1.99+ | Compile-time safety |
| Database | **PostgreSQL** | 17 | Relational + JSONB |
| ORM | **Typed Models** | — | Compile-time query check |
| Session | **Built-in** | — | Laravel Rust auth |

### Tactical Engine
| Komponen | Teknologi | Keterangan |
|----------|-----------|------------|
| Language | **Rust** | Microservice terpisah |
| Fungsi | Spatial analysis | Interpretasi taktik |
| API | HTTP JSON | Internal communication |

## 🏗️ Arsitektur Sistem

Fotzet menggunakan arsitektur **modular monorepo** dengan pemisahan tanggung jawab yang jelas:

```mermaid
flowchart TB
    U[User / Browser]

    subgraph FRONTEND[Frontend Layer]
        NEXT[Next.js]
        UI[UI Components]
        TACTICAL[Tactical Workspace]
        CANVAS[React Konva]
    end

    subgraph BACKEND[Backend Layer]
        LARAVEL[Laravel Rust API]
        AUTH[Authentication]
        CLUB[Club & Player Management]
        FORMATION[Formation Management]
        TACTICS[Tactical Management]
    end

    subgraph ENGINE[Processing Layer]
        RUST[Rust Tactical Engine]
        SPATIAL[Spatial Analysis]
        MOVEMENT[Movement Classification]
        INTERPRET[Tactical Interpretation]
    end

    DB[(PostgreSQL)]

    U --> NEXT
    NEXT --> UI
    NEXT --> TACTICAL
    TACTICAL --> CANVAS
    NEXT <-->|REST API| LARAVEL

    LARAVEL --> AUTH
    LARAVEL --> CLUB
    LARAVEL --> FORMATION
    LARAVEL --> TACTICS

    LARAVEL <-->|HTTP JSON| RUST
    RUST --> SPATIAL
    RUST --> MOVEMENT
    RUST --> INTERPRET

    LARAVEL <-->|SQL / Typed Models| DB
```

### Prinsip Arsitektur
- **Separation of Concerns** — Setiap komponen punya tanggung jawab spesifik
- **Modular Architecture** — Komponen independen dan dapat dikembangkan terpisah
- **Single Source of Truth** — PostgreSQL sebagai satu-satunya penyimpanan data
- **Explicit Data Contracts** — API terdokumentasi dengan jelas
- **Backward Compatibility** — Versi skema dokumen taktik untuk migrasi data

## 🚀 Instalasi & Development

### Prasyarat
- **Node.js** 22 LTS
- **pnpm** 11.20+ (package manager)
- **Rust** 1.99+
- **Laravel CLI** (untuk Laravel Rust)
- **PostgreSQL** 17

### Setup Lokal

> Development berjalan **tanpa Docker** — seluruh komponen di environment lokal.

#### 1️⃣ Clone Repository
```bash
git clone https://github.com/kalyzet/fotzet.git
cd fotzet
```

#### 2️⃣ Setup Database
```bash
# Buat database PostgreSQL
psql -U postgres -c "CREATE DATABASE fotzet;"

# Jalankan migrasi
cd apps/api
laravel migrate
```

#### 3️⃣ Setup Backend (Laravel Rust)
```bash
cd apps/api

# Install dependencies
cargo build

# Copy environment file
cp .env.example .env

# Generate app key
laravel key:generate

# Jalankan server
laravel dev
# Server berjalan di http://localhost:8000
```

#### 4️⃣ Setup Frontend (Next.js)
```bash
cd apps/web

# Install dependencies
pnpm install

# Jalankan development server
pnpm dev
# Aplikasi berjalan di http://localhost:3000
```

#### 5️⃣ Setup Tactical Engine (Opsional)
```bash
cd services/tactical-engine

# Build dan jalankan
cargo run --release
# Engine berjalan di http://localhost:3001
```

### Environment Variables

**Backend (`apps/api/.env`)**
```env
APP_ENV=local
APP_KEY=
APP_URL=http://localhost:8000

DB_CONNECTION=postgres
DB_HOST=localhost
DB_PORT=5432
DB_DATABASE=fotzet
DB_USERNAME=postgres
DB_PASSWORD=

TACTICAL_ENGINE_URL=http://localhost:3001
```

**Frontend (`apps/web/.env.local`)**
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Testing

```bash
# Backend tests (Laravel Rust)
cd apps/api
cargo test --jobs 1

# Frontend build check
cd apps/web
pnpm build
pnpm lint
```

## 📁 Struktur Proyek

```text
fotzet/
│
├── apps/
│   ├── web/                      # Frontend Next.js
│   │   ├── app/                  # App Router pages
│   │   ├── components/           # React components
│   │   │   ├── clubs/            # Club components
│   │   │   ├── players/          # Player components
│   │   │   ├── formations/       # Formation editor
│   │   │   ├── tactics/          # Tactical workspace
│   │   │   └── ui/               # Base UI components
│   │   ├── features/             # Feature modules
│   │   ├── lib/                  # Utilities & helpers
│   │   ├── schemas/              # Zod validation schemas
│   │   └── types/                # TypeScript types
│   │
│   └── api/                      # Backend Laravel Rust
│       ├── src/
│       │   ├── models/           # Database models
│       │   ├── http/
│       │   │   ├── handlers/     # Route handlers
│       │   │   └── middleware/   # HTTP middleware
│       │   ├── config/           # Configuration
│       │   └── console/          # CLI commands
│       ├── database/
│       │   └── migrations/       # Database migrations
│       └── tests/                # Feature & unit tests
│
├── services/
│   └── tactical-engine/          # Rust tactical processing
│       ├── src/
│       │   ├── api/              # HTTP API
│       │   ├── domain/           # Domain models
│       │   ├── geometry/         # Coordinate calculations
│       │   ├── movement/         # Movement classification
│       │   ├── analysis/         # Spatial analysis
│       │   └── interpretation/   # Tactical interpretation
│       └── tests/
│
├── docs/                         # Dokumentasi
│   ├── ARCHITECTURE.md           # Arsitektur sistem & database
│   └── MVP.md                    # Changelog rilis
│
├── archive/                      # Dokumen planning
│   ├── PRD.md                    # Product requirements
│   └── DESIGN.md                 # Design guidelines
│
├── assets/                       # Static assets
│   ├── icon.png                  # Logo aplikasi
│   ├── default_club.jpg          # Avatar default klub
│   └── default_player.png        # Avatar default pemain
│
├── AGENTS.md                     # Panduan AI/Agent
├── TODO.md                       # Task tracker
├── LICENSE                       # PolyForm Noncommercial 1.0.0
└── README.md                     # Dokumen ini
```

## 📚 Dokumentasi

### Dokumentasi Teknis
- **[ARCHITECTURE.md](docs/ARCHITECTURE.md)** — Arsitektur sistem lengkap, skema database, API contracts, dan data flow
- **[PRD.md](archive/PRD.md)** — Product Requirements Document, roadmap, dan acceptance criteria MVP
- **[DESIGN.md](archive/DESIGN.md)** — Design guidelines, color palette, typography, component design
- **[MVP.md](docs/MVP.md)** — Changelog rilis dan tracking fitur yang sudah diimplementasikan
- **[AGENTS.md](AGENTS.md)** — Panduan pengembangan untuk AI agent dan developer

### Dokumentasi Database

Fotzet menggunakan PostgreSQL dengan 15+ tabel relasional dan JSONB untuk dokumen taktik.

**Entitas Utama:**
- `users` — Akun pengguna
- `clubs` — Data klub
- `players` — Identitas pemain
- `club_players` — Keanggotaan skuad (dengan nomor punggung & kapten)
- `player_transfers` — Riwayat transfer
- `formations` — Template formasi
- `formation_positions` — Posisi pemain dalam formasi
- `tactics` — Identitas dokumen taktik
- `tactical_scenarios` — Skenario alternatif
- `tactical_documents` — Konfigurasi visual (JSONB)

**Fitur Database:**
- Foreign key constraints untuk data integrity
- Soft delete untuk data penting
- UUID sebagai primary key
- JSONB untuk dokumen taktik fleksibel dengan schema versioning
- Database browser read-only untuk debugging

### API Documentation

Backend menyediakan REST API dengan prefix `/api/v1`:

**Authentication**
- `POST /api/v1/auth/login` — Login
- `POST /api/v1/auth/logout` — Logout
- `GET /api/v1/auth/me` — User info

**Clubs**
- `GET|POST /api/v1/clubs` — List/Create
- `GET|PUT|DELETE /api/v1/clubs/{club}` — Read/Update/Delete

**Players**
- `GET|POST /api/v1/players` — List/Create
- `GET|PUT|DELETE /api/v1/players/{player}` — Read/Update/Delete
- `POST /api/v1/players/{player}/transfer` — Transfer pemain

**Squad Management**
- `GET /api/v1/clubs/{club}/players` — Squad list
- `PUT /api/v1/clubs/{club}/squad` — Bulk update nomor & kapten

**Formations**
- `GET|POST /api/v1/clubs/{club}/formations` — List/Create
- `GET|PUT|DELETE /api/v1/formations/{formation}` — Read/Update/Delete
- `POST /api/v1/formations/{formation}/duplicate` — Duplicate

**Tactics**
- `GET|POST /api/v1/clubs/{club}/tactics` — List/Create
- `GET|PUT|DELETE /api/v1/tactics/{tactic}` — Read/Update/Delete
- `GET /api/v1/tactics/{tactic}/scenarios` — List scenarios
- `GET|PUT /api/v1/scenarios/{scenario}/document` — Tactical document

**Database**
- `GET /api/v1/database/tables` — List tables (read-only)
- `GET /api/v1/database/tables/{table}/rows` — Table rows

### ✅ Fitur MVP Selesai
- [x] Authentication & user management
- [x] Multi-club management dengan categorization
- [x] Player management dengan profil lengkap
- [x] Squad management (nomor punggung, kapten)
- [x] Player transfer system (termasuk Free Agent)
- [x] Formation management dengan templates
- [x] Formation editor dengan drag-and-drop
- [x] Tactical workspace interaktif
- [x] Sistem keyframe (10 langkah per skenario)
- [x] Bidak pemain dengan avatar + nomor punggung
- [x] Bidak lawan hingga 11 pemain
- [x] Ball control (toggle, drag position)
- [x] Multi-scenario tactical planning
- [x] Rename skenario inline
- [x] Mode presentasi fullscreen
- [x] Playback animasi (maju, mundur, reset)
- [x] Tactical document persistence (JSONB)
- [x] Export JSON dokumen taktik
- [x] Database browser (read-only)
- [x] Backup & restore data

### 🔮 Roadmap Masa Depan
- Opponent team visualization lengkap
- Two-team tactical analysis
- Advanced movement classification
- AI-assisted tactical interpretation
- Tactical comparison tool
- Advanced presentation timeline
- Mobile optimization
- Multi-user collaboration (opsional)

Lihat [MVP.md](docs/MVP.md) untuk changelog lengkap dan [TODO.md](TODO.md) untuk task tracker.

## 🤝 Kontribusi

Proyek ini bersifat **nonkomersial** dan terbuka untuk kontribusi sesuai [PolyForm Noncommercial License 1.0.0](LICENSE).

### Cara Berkontribusi
1. Fork repository
2. Buat branch feature (`git checkout -b feature/AmazingFeature`)
3. Commit perubahan (`git commit -m 'Add some AmazingFeature'`)
4. Push ke branch (`git push origin feature/AmazingFeature`)
5. Buat Pull Request

### Panduan Kontribusi
- Ikuti konvensi kode yang ada di proyek
- Jalankan `cargo test --jobs 1` (backend) dan `pnpm build` (frontend) sebelum commit
- Tambahkan entry ke `docs/MVP.md` untuk fitur besar
- Update dokumentasi di `docs/ARCHITECTURE.md` jika ada perubahan arsitektur
- **JANGAN** jalankan `migrate:fresh`, `db:seed`, atau perintah destruktif tanpa izin eksplisit

Lihat [AGENTS.md](AGENTS.md) untuk panduan lengkap pengembangan dan aturan proteksi data.

## 📄 Lisensi

Fotzet dilisensikan di bawah **[PolyForm Noncommercial License 1.0.0](LICENSE)**.

### ✅ Penggunaan Diizinkan (Tanpa Lisensi Tambahan)
- **Pribadi** — Penggunaan personal untuk hobi dan pembelajaran
- **Riset** — Penelitian akademik dan eksperimen
- **Organisasi Nonkomersial** — Sekolah, universitas, lembaga amal, pemerintah
- **Open Source** — Modifikasi dan distribusi untuk tujuan nonkomersial

### ❌ Penggunaan Memerlukan Lisensi Komersial
- **Perusahaan** — Penggunaan internal di organisasi komersial
- **Produk/Layanan Berbayar** — Integrasi ke produk atau layanan yang menghasilkan revenue
- **SaaS** — Deployment sebagai layanan cloud berbayar
- **Konsultan** — Penggunaan dalam proyek klien komersial

**Untuk lisensi komersial, hubungi:**  
📧 Email: [muhammadhaikal3037@gmail.com](mailto:muhammadhaikal3037@gmail.com)  
🐙 GitHub: [@kalyzet](https://github.com/kalyzet)

### Required Notice
> **Copyright © 2026 Muhammad Haikal**  
> https://github.com/kalyzet/fotzet

Pemberitahuan ini harus disertakan dalam semua salinan atau bagian substansial dari software.

## 🙏 Acknowledgments

- **Laravel Rust** — Framework modern Rust untuk web development
- **shadcn/ui** — Beautiful and accessible component library
- **React Konva** — Canvas library untuk tactical board
- **PostgreSQL** — Reliable database untuk data persistence
- **Next.js Team** — Powerful React framework

## 📞 Kontak & Support

- **GitHub Issues** — [github.com/kalyzet/fotzet/issues](https://github.com/kalyzet/fotzet/issues)
- **Email** — muhammadhaikal3037@gmail.com
- **GitHub** — [@kalyzet](https://github.com/kalyzet)

<div align="center">
    
  Jika proyek ini berguna, berikan ⭐️ di GitHub!
  
</div>
