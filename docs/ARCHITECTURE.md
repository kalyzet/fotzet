# Architecture Document

# Football Club & Tactical Planner

**Document Type:** System Architecture Document  
**Project Name:** Fotzet
**Project Category:** Web Application  
**Architecture Style:** Modular Backend + Dedicated Processing Engine  
**Version:** 1.0.0  
**Status:** Planned

---

# 1. Architecture Overview

## 1.1. Introduction

Fotzet menggunakan arsitektur modular yang memisahkan antarmuka pengguna, business logic, penyimpanan data, dan pemrosesan taktik.

Sistem terdiri dari tiga komponen aplikasi utama:

1. **Next.js:** menangani seluruh antarmuka dan interaksi pengguna.
2. **Laravel Rust:** menjadi backend utama yang mengelola business logic, API, autentikasi, dan database — framework resmi Laravel berbasis Rust (Axum + Tokio, status beta 0.x), berjalan sebagai satu biner native tanpa runtime PHP.
3. **Rust:** menjadi tactical processing engine yang bertanggung jawab terhadap analisis spasial dan interpretasi pergerakan pemain.

PostgreSQL digunakan sebagai database utama untuk menyimpan data relasional dan dokumen taktik.

Arsitektur ini dirancang agar setiap komponen dapat dikembangkan secara independen tanpa menciptakan ketergantungan yang tidak diperlukan.

## 1.2. Architectural Principles

Pengembangan arsitektur mengikuti prinsip berikut:

- Separation of Concerns.
- Modular Architecture.
- Single Source of Truth.
- Data Integrity.
- Explicit Data Contracts.
- Incremental Development.
- Backward Compatibility.
- Independent Tactical Processing.

## 1.3. High-Level Architecture

```mermaid
flowchart TB
    U["User / Browser"]

    subgraph FRONTEND["Frontend Layer"]
        NEXT["Next.js"]
        UI["UI Components"]
        TACTICAL["Tactical Workspace"]
        CANVAS["React Konva"]
    end

    subgraph BACKEND["Backend Layer"]
        LARAVEL["Laravel Rust API"]
        AUTH["Authentication"]
        CLUB["Club & Player Management"]
        FORMATION["Formation Management"]
        TACTICS["Tactical Management"]
    end

    subgraph ENGINE["Processing Layer"]
        RUST["Rust Tactical Engine"]
        SPATIAL["Spatial Analysis"]
        MOVEMENT["Movement Classification"]
        INTERPRET["Tactical Interpretation"]
    end

    DB[("PostgreSQL")]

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

## 1.4. System Responsibilities

| Component   | Responsibility                           |
| ----------- | ---------------------------------------- |
| Next.js     | Frontend application                     |
| TypeScript  | Frontend logic and type safety           |
| React Konva | Tactical Board rendering and interaction |
| Motion      | UI and tactical animation                |
| Laravel Rust   | Main backend and business logic          |
| Typed Models   | Database access (compile-time checked)   |
| PostgreSQL  | Persistent data storage                  |
| JSONB       | Tactical document storage                |
| Rust        | Tactical processing                      |
| Zod         | Frontend data validation                 |
| OpenAPI     | API contract documentation               |

---

# 2. Project Structure

Proyek menggunakan pendekatan monorepo agar seluruh komponen aplikasi dapat dikelola dalam satu repository.

## 2.1. Repository Structure

```text
football-tactical-planner/
│
├── apps/
│   │
│   ├── web/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/
│   │   │   ├── dashboard/
│   │   │   ├── clubs/
│   │   │   ├── players/
│   │   │   ├── formations/
│   │   │   └── tactics/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── schemas/
│   │   ├── types/
│   │   └── public/
│   │
│   └── api/
│       ├── src/
│       │   ├── models/
│       │   ├── modules/
│       │   │   ├── auth/
│       │   │   ├── clubs/
│       │   │   ├── players/
│       │   │   ├── formations/
│       │   │   ├── tactics/
│       │   │   └── tactical_engine/
│       │   ├── routes/
│       │   ├── services/
│       │   ├── dtos/
│       │   └── enums/
│       ├── database/
│       │   └── migrations/
│       ├── config/
│       ├── tests/
│       └── Cargo.toml
│
├── services/
│   │
│   └── tactical-engine/
│       ├── src/
│       │   ├── api/
│       │   ├── domain/
│       │   ├── geometry/
│       │   ├── movement/
│       │   ├── analysis/
│       │   ├── interpretation/
│       │   ├── models/
│       │   ├── errors/
│       │   └── main.rs
│       ├── tests/
│       └── Cargo.toml
│
├── docs/
│   ├── PRD.md
│   ├── ARCHITECTURE.md
│   ├── API.md
│   └── DATABASE.md
│
├── infrastructure/
│   ├── docker/
│   └── deployment/
│
├── .gitignore
├── docker-compose.yml
└── README.md
```

Struktur tersebut merupakan rancangan awal. Direktori dan modul dapat disesuaikan ketika implementasi mulai berkembang.

## 2.2. Frontend Structure

Next.js menggunakan pendekatan feature-based architecture.

Setiap fitur memiliki komponen, hooks, types, dan kebutuhan khusus masing-masing.

Contoh:

```text
features/
│
├── clubs/
│   ├── components/
│   ├── hooks/
│   ├── services/
│   ├── schemas/
│   └── types/
│
├── players/
│   ├── components/
│   ├── hooks/
│   ├── services/
│   ├── schemas/
│   └── types/
│
├── formations/
│   ├── components/
│   ├── canvas/
│   ├── hooks/
│   ├── services/
│   └── types/
│
└── tactics/
    ├── components/
    ├── canvas/
    ├── objects/
    ├── timeline/
    ├── hooks/
    ├── services/
    ├── schemas/
    └── types/
```

Tactical Workspace harus dipisahkan dari komponen UI umum karena memiliki kebutuhan interaksi, pengelolaan state, dan rendering yang lebih kompleks.

---

# 3. Frontend Architecture

## 3.1. Next.js

Next.js menjadi entry point aplikasi web.

Tanggung jawab:

- Routing.
- Page rendering.
- Dashboard.
- Club Management UI.
- Player Management UI.
- Formation Editor.
- Tactical Workspace.
- Presentation Mode.
- API communication.
- Client-side state management.

Gunakan TypeScript secara konsisten untuk menjaga kontrak data antarkomponen.

## 3.2. State Management

State aplikasi dibagi menjadi beberapa kategori.

**Server State**

Digunakan untuk data yang berasal dari Laravel Rust.

Contoh:

- Daftar klub.
- Profil pemain.
- Skuad.
- Daftar formasi.
- Dokumen taktik.

Dapat menggunakan TanStack Query untuk fetching, caching, dan sinkronisasi data server.

**Local UI State**

Digunakan untuk interaksi komponen.

Contoh:

- Sidebar terbuka atau tertutup.
- Modal.
- Tab aktif.
- Selected player.
- Selected object.

Gunakan React state dan hooks.

**Tactical Editor State**

Digunakan untuk seluruh perubahan sementara pada Tactical Workspace.

Contoh:

- Posisi pemain.
- Posisi bola.
- Selected object.
- Drawing tools.
- Movement paths.
- Animation timeline.
- Undo dan redo.
- Dirty state.

Tactical Editor State harus dipisahkan dari Server State.

Perubahan pada canvas tidak harus langsung dikirim ke backend setiap kali pengguna menggeser objek.

Sistem menyimpan perubahan lokal terlebih dahulu, kemudian mengirim dokumen ketika pengguna melakukan save atau menggunakan mekanisme autosave yang aman.

## 3.3. Tactical Canvas

React Konva digunakan untuk membangun Tactical Board.

Objek visual dibagi menjadi beberapa kategori:

| Object         | Description         |
| -------------- | ------------------- |
| Pitch          | Lapangan sepak bola |
| Player Marker  | Penanda pemain      |
| Ball Marker    | Penanda bola        |
| Movement Arrow | Arah pergerakan     |
| Passing Line   | Jalur operan        |
| Zone           | Area taktis         |
| Annotation     | Catatan visual      |
| Target Marker  | Penanda tujuan      |

Seluruh koordinat menggunakan sistem koordinat relatif terhadap ukuran lapangan.

### Coordinate System

Gunakan rentang koordinat 0–100 untuk kedua sumbu.

- X: posisi horizontal.
- Y: posisi vertikal.

Contoh:

```json
{
    "x": 50,
    "y": 25
}
```

Nilai tersebut menunjukkan posisi relatif pada lapangan, bukan pixel absolut.

Keuntungannya:

- Responsif terhadap perubahan ukuran canvas.
- Dokumen dapat ditampilkan pada berbagai resolusi.
- Tidak bergantung pada ukuran layar pengguna.
- Lebih mudah diproses Rust.

Konversi koordinat relatif menjadi pixel dilakukan oleh frontend.

---

# 4. Laravel Rust Backend Architecture

## 4.1. Backend Responsibilities

Laravel Rust menjadi pusat seluruh business logic aplikasi.

Tanggung jawab utama:

- Authentication.
- User management.
- Club management.
- Player management.
- Squad management.
- Player transfer.
- Formation management.
- Tactical management.
- Tactical document persistence.
- Tactical engine integration.
- Data validation.
- Database transactions.

## 4.2. Modular Backend Structure

Backend menggunakan pendekatan modular berdasarkan domain bisnis.

```text
src/
│
├── models/
│
├── modules/
│   ├── auth/
│   ├── clubs/
│   ├── players/
│   ├── formations/
│   ├── tactics/
│   └── tactical_engine/
│
├── routes/
│
├── services/
│
├── dtos/
│
├── enums/
│
└── main.rs
```

Setiap modul bertanggung jawab terhadap domain masing-masing.

### Module Responsibilities

**auth**

Mengelola autentikasi dan identitas pengguna.

**clubs**

Mengelola informasi klub dan konfigurasi tim.

**players**

Mengelola identitas pemain, keanggotaan skuad, dan transfer.

**formations**

Mengelola template formasi dan konfigurasi posisi pemain.

**tactics**

Mengelola dokumen taktik, skenario, instruksi, dan animasi.

**tactical_engine**

Mengatur komunikasi dengan Rust dan mengelola hasil pemrosesan.

## 4.3. Backend Design Principles

- Handler tidak menampung business logic yang kompleks.
- Attribute `#[validate(...)]` digunakan untuk validasi request.
- Service digunakan untuk proses bisnis.
- Response builder/DTO digunakan untuk mengatur response.
- Typed models Laravel Rust digunakan untuk operasi database — struktur kolom dipetakan ke field struct, kesalahan tipe tertangkap saat compile.
- Database transaction digunakan untuk operasi yang melibatkan beberapa perubahan data.
- Tactical Engine Client digunakan sebagai lapisan komunikasi khusus dengan Rust.

Hindari membuat abstraksi yang tidak memiliki kebutuhan nyata.

---

# 5. Database Architecture

## 5.1. Database Selection

Database utama menggunakan PostgreSQL.

Alasan pemilihan:

- Mendukung relational data.
- Mendukung JSONB.
- Memiliki transaksi ACID.
- Mendukung foreign key dan constraint.
- Mendukung indexing yang fleksibel.
- Cocok untuk menyimpan dokumen taktik terstruktur.

## 5.2. Entity Relationship

```mermaid
erDiagram
    USERS ||--o{ CLUBS : owns

    CLUBS ||--o{ CLUB_PLAYERS : has
    PLAYERS ||--o{ CLUB_PLAYERS : joins

    PLAYERS ||--o{ PLAYER_TRANSFERS : involved

    CLUBS ||--o{ FORMATIONS : owns
    FORMATIONS ||--o{ FORMATION_POSITIONS : contains

    CLUBS ||--o{ TACTICS : owns
    FORMATIONS o|--o{ TACTICS : references

    TACTICS ||--o{ TACTICAL_SCENARIOS : contains
    TACTICAL_SCENARIOS ||--|| TACTICAL_DOCUMENTS : stores
```

Diagram tersebut menggambarkan hubungan utama. Detail constraint dan aturan kepemilikan ditentukan pada implementasi database.

## 5.3. Table Definitions

### users

Menyimpan akun pengguna.

| Column     | Type      | Description      |
| ---------- | --------- | ---------------- |
| id         | UUID      | Primary key      |
| name       | VARCHAR   | Nama pengguna    |
| email      | VARCHAR   | Email            |
| password   | VARCHAR   | Password hash    |
| locale     | VARCHAR   | Bahasa UI akun (`id` default / `en`), dibaca dari header `Accept-Language` |
| created_at | TIMESTAMP | Waktu dibuat     |
| updated_at | TIMESTAMP | Waktu diperbarui |

### clubs

Menyimpan informasi klub.

| Column       | Type      | Description         |
| ------------ | --------- | ------------------- |
| id           | UUID      | Primary key         |
| user_id      | UUID      | Pemilik klub        |
| name         | VARCHAR   | Nama klub           |
| slug         | VARCHAR   | Identitas URL       |
| logo_path    | VARCHAR   | Lokasi logo         |
| category     | VARCHAR   | Kategori tim custom |
| country      | VARCHAR   | Negara              |
| description  | TEXT      | Deskripsi           |
| founded_year | SMALLINT  | Tahun berdiri       |
| created_at   | TIMESTAMP | Waktu dibuat        |
| updated_at   | TIMESTAMP | Waktu diperbarui    |

### players

Menyimpan identitas utama pemain.

| Column              | Type      | Description       |
| ------------------- | --------- | ----------------- |
| id                  | UUID      | Primary key       |
| user_id             | UUID      | Pemilik data      |
| name                | VARCHAR   | Nama pemain       |
| photo_path          | VARCHAR   | Lokasi foto       |
| date_of_birth       | DATE      | Tanggal lahir     |
| height_cm           | SMALLINT  | Tinggi            |
| weight_kg           | SMALLINT  | Berat             |
| preferred_foot      | VARCHAR   | Kaki dominan      |
| primary_position    | VARCHAR   | Posisi utama      |
| secondary_positions | JSONB     | Posisi alternatif |
| attributes          | JSONB     | Atribut pemain    |
| created_at          | TIMESTAMP | Waktu dibuat      |
| updated_at          | TIMESTAMP | Waktu diperbarui  |

### club_players

Menyimpan hubungan pemain dengan klub.

| Column        | Type      | Description        |
| ------------- | --------- | ------------------ |
| id            | UUID      | Primary key        |
| club_id       | UUID      | Klub               |
| player_id     | UUID      | Pemain             |
| jersey_number | SMALLINT  | Nomor punggung     |
| captain_order | SMALLINT  | Peringkat kapten (1-5) |
| joined_at     | DATE      | Tanggal bergabung  |
| left_at       | DATE      | Tanggal keluar     |
| status        | VARCHAR   | Status keanggotaan |
| created_at    | TIMESTAMP | Waktu dibuat       |
| updated_at    | TIMESTAMP | Waktu diperbarui   |

Satu pemain dapat memiliki beberapa riwayat keanggotaan klub.

Untuk versi awal, satu pemain hanya boleh memiliki satu keanggotaan klub aktif pada satu waktu. Aturan ini harus diterapkan menggunakan validasi backend dan database constraint yang sesuai.

### player_transfers

Menyimpan riwayat perpindahan pemain.

| Column         | Type      | Description       |
| -------------- | --------- | ----------------- |
| id             | UUID      | Primary key       |
| player_id      | UUID      | Pemain            |
| from_club_id   | UUID      | Klub asal (nullable = pemain Free Agent) |
| to_club_id     | UUID      | Klub tujuan (nullable = pemain dilepas sebagai Free Agent) |
| transferred_at | TIMESTAMP | Waktu perpindahan |
| notes          | TEXT      | Catatan           |
| created_at     | TIMESTAMP | Waktu dibuat      |

Perpindahan pemain harus dilakukan dalam satu database transaction.

Semantik Free Agent pada transfer:
- `from_club_id` **tidak dikirim klien** — diturunkan backend dari keanggotaan aktif pemain, sehingga riwayat transfer mustahil salah catat. Daftar pemain (`GET /players`) menyertakan `club_id` agar frontend bisa menampilkan From Club secara otomatis.
- `to_club_id = null` → pemain dilepas menjadi Free Agent; keanggotaan aktif dinonaktifkan, tidak ada keanggotaan baru.
- Pemain tanpa keanggotaan aktif + `to_club_id = null` (tanpa perubahan) ditolak `422`; transfer ke klub yang sama dengan klub asal juga ditolak `422`.
- Invariant "maksimal satu keanggotaan aktif per pemain" divalidasi di handler transfer.

### formations

Menyimpan template formasi.

| Column         | Type      | Description      |
| -------------- | --------- | ---------------- |
| id             | UUID      | Primary key      |
| club_id        | UUID      | Pemilik formasi  |
| name           | VARCHAR   | Nama formasi     |
| formation_code | VARCHAR   | Contoh 4-3-3     |
| description    | TEXT      | Deskripsi        |
| is_default     | BOOLEAN   | Formasi utama    |
| created_at     | TIMESTAMP | Waktu dibuat     |
| updated_at     | TIMESTAMP | Waktu diperbarui |

### formation_positions

Menyimpan posisi pemain dalam template formasi.

| Column        | Type      | Description          |
| ------------- | --------- | -------------------- |
| id            | UUID      | Primary key          |
| formation_id  | UUID      | Formasi              |
| player_id     | UUID      | Pemain               |
| position_code | VARCHAR   | Posisi spesifik      |
| x             | DECIMAL   | Koordinat horizontal |
| y             | DECIMAL   | Koordinat vertikal   |
| created_at    | TIMESTAMP | Waktu dibuat         |
| updated_at    | TIMESTAMP | Waktu diperbarui     |

Formasi dapat dibuat tanpa langsung menentukan seluruh pemain. Posisi awal dapat menggunakan slot posisi yang belum terisi.

### tactics

Menyimpan identitas taktik.

| Column       | Type      | Description       |
| ------------ | --------- | ----------------- |
| id           | UUID      | Primary key       |
| club_id      | UUID      | Pemilik taktik    |
| formation_id | UUID      | Formasi referensi |
| name         | VARCHAR   | Nama taktik       |
| category     | VARCHAR   | Kategori taktik   |
| description  | TEXT      | Deskripsi         |
| created_at   | TIMESTAMP | Waktu dibuat      |
| updated_at   | TIMESTAMP | Waktu diperbarui  |

### tactical_scenarios

Menyimpan alternatif skenario dalam satu taktik.

| Column      | Type      | Description      |
| ----------- | --------- | ---------------- |
| id          | UUID      | Primary key      |
| tactic_id   | UUID      | Taktik induk     |
| name        | VARCHAR   | Nama skenario    |
| description | TEXT      | Deskripsi        |
| sort_order  | INTEGER   | Urutan           |
| created_at  | TIMESTAMP | Waktu dibuat     |
| updated_at  | TIMESTAMP | Waktu diperbarui |

### tactical_documents

Menyimpan konfigurasi visual setiap skenario.

| Column         | Type      | Description            |
| -------------- | --------- | ---------------------- |
| id             | UUID      | Primary key            |
| scenario_id    | UUID      | Skenario               |
| schema_version | INTEGER   | Versi struktur dokumen |
| document       | JSONB     | Konfigurasi visual     |
| created_at     | TIMESTAMP | Waktu dibuat           |
| updated_at     | TIMESTAMP | Waktu diperbarui       |

Instruksi dan animation steps pada versi awal disimpan di dalam JSONB agar seluruh konfigurasi sebuah skenario dapat dikelola sebagai satu dokumen.

Pemisahan menjadi tabel tersendiri dapat dipertimbangkan apabila nantinya dibutuhkan pencarian atau analisis data yang lebih spesifik.

## 5.4. Database Integrity

Ketentuan penting:

- Semua tabel utama menggunakan UUID.
- Relasi menggunakan foreign key.
- Data klub harus dimiliki oleh user yang sesuai.
- Pemain hanya dapat dimasukkan ke klub milik pengguna.
- Nomor punggung tidak boleh duplikat dalam satu skuad aktif.
- Posisi formasi harus memiliki koordinat valid.
- Taktik harus memiliki referensi klub yang valid.
- Skenario harus terhubung ke taktik yang benar.
- Dokumen taktik harus memiliki versi skema.
- Penghapusan data harus mempertimbangkan dependensi.

Gunakan soft delete untuk entitas yang membutuhkan pemulihan atau histori, seperti klub dan pemain. Jangan menggunakan cascade delete secara sembarangan untuk data histori transfer.

---

# 6. Tactical Document Architecture

Bagian ini merupakan salah satu fondasi terpenting dalam aplikasi.

Tactical Workspace membutuhkan penyimpanan objek visual yang fleksibel karena jumlah objek dan jenis instruksi dapat berkembang.

## 6.1. Document Structure

Dokumen taktik menggunakan JSONB dengan struktur terdefinisi.

Contoh:

```json
{
    "schemaVersion": 1,
    "metadata": {
        "name": "4-3-3 Attacking",
        "orientation": "vertical"
    },
    "pitch": {
        "type": "11v11"
    },
    "lineup": {
        "formationId": "formation-uuid",
        "snapshot": []
    },
    "ball": {
        "visible": true,
        "position": {
            "x": 50,
            "y": 30
        }
    },
    "players": [
        {
            "playerId": "player-uuid",
            "slot": "RW",
            "position": {
                "x": 80,
                "y": 25
            }
        }
    ],
    "movements": [],
    "annotations": [],
    "instructions": [],
    "animationSteps": []
}
```

Struktur tersebut merupakan kontrak awal yang akan divalidasi menggunakan Zod di frontend dan validasi skema di backend.

## 6.2. Document Components

**Metadata**

Informasi identitas dan konfigurasi tampilan dokumen.

**Pitch**

Konfigurasi lapangan dan orientasi.

**Lineup Snapshot**

Salinan susunan pemain ketika taktik dibuat.

Snapshot menyimpan informasi yang diperlukan untuk membuka kembali taktik meskipun template formasi atau data keanggotaan klub berubah.

**Ball**

Informasi visibilitas dan posisi bola.

**Players**

Daftar pemain beserta posisi visualnya.

**Movements**

Data perpindahan pemain dari titik awal menuju titik tujuan.

**Annotations**

Garis, panah, zona, dan catatan visual.

**Instructions**

Penjelasan taktik secara manual atau hasil interpretasi.

**Animation Steps**

Urutan pergerakan dan perubahan visual selama presentasi.

## 6.3. Document Versioning

Setiap dokumen harus memiliki `schemaVersion`.

Ketika struktur JSONB mengalami perubahan:

1. Versi struktur diperbarui.
2. Sistem menyediakan migrasi dokumen.
3. Dokumen lama dapat dibaca melalui compatibility layer.
4. Data lama tidak boleh diubah tanpa proses migrasi yang jelas.

Tujuannya agar perubahan Tactical Workspace tidak merusak dokumen yang sudah tersimpan.

## 6.4. Snapshot Strategy

Formasi dan taktik menggunakan strategi penyimpanan berbeda.

**Formation**

Menjadi template susunan awal yang dapat digunakan kembali.

**Tactical Document**

Menyimpan snapshot lineup dan konfigurasi visual tersendiri.

Contoh:

- Formasi 4-3-3 dibuat.
- Taktik A dibuat berdasarkan formasi tersebut.
- Taktik B dibuat berdasarkan formasi yang sama.
- Taktik A memiliki susunan dan pergerakan tersendiri.
- Taktik B memiliki susunan dan pergerakan tersendiri.

Perubahan pada formasi utama tidak secara otomatis mengubah kedua dokumen taktik.

---

# 7. Rust Tactical Engine Architecture

## 7.1. Purpose

Rust digunakan sebagai mesin pemrosesan taktik yang menerima data terstruktur dan menghasilkan analisis pergerakan pemain.

Rust bukan game engine dan bukan sistem simulasi pertandingan otomatis.

Seluruh pergerakan tetap ditentukan oleh pelatih.

## 7.2. Internal Modules

```text
tactical-engine/
│
├── src/
│   ├── api/
│   │   ├── routes.rs
│   │   ├── handlers.rs
│   │   └── middleware.rs
│   │
│   ├── domain/
│   │   ├── player.rs
│   │   ├── ball.rs
│   │   └── tactical_document.rs
│   │
│   ├── geometry/
│   │   ├── coordinate.rs
│   │   ├── distance.rs
│   │   └── vector.rs
│   │
│   ├── movement/
│   │   ├── classification.rs
│   │   ├── trajectory.rs
│   │   └── patterns.rs
│   │
│   ├── analysis/
│   │   ├── spatial.rs
│   │   ├── relationships.rs
│   │   └── ball_analysis.rs
│   │
│   ├── interpretation/
│   │   ├── rules.rs
│   │   ├── context.rs
│   │   └── output.rs
│   │
│   ├── models/
│   ├── errors/
│   └── main.rs
│
├── tests/
└── Cargo.toml
```

## 7.3. Engine Responsibilities

### Geometry Processing

Mengelola operasi matematis:

- Jarak antartitik.
- Arah vektor.
- Perubahan koordinat.
- Posisi relatif.
- Perhitungan area.

### Movement Classification

Mengidentifikasi pola pergerakan berdasarkan data posisi dan konteks.

Contoh:

- Diagonal Run.
- Forward Run.
- Backward Movement.
- Lateral Movement.
- Overlapping Run.
- Underlapping Run.
- Inward Movement.
- Outward Movement.

Klasifikasi harus menggunakan aturan dan konteks yang jelas. Tidak semua perubahan koordinat dapat dianggap sebagai pola taktik tertentu.

### Spatial Analysis

Menganalisis hubungan spasial:

- Jarak antarpemain.
- Posisi relatif pemain.
- Perubahan jarak.
- Ruang yang ditinggalkan.
- Ruang yang ditempati.
- Hubungan pemain dengan bola.

### Tactical Interpretation

Menggabungkan hasil analisis menjadi struktur interpretasi.

Contoh output:

```json
{
    "interpretations": [
        {
            "playerId": "player-uuid",
            "movementType": "inward-movement",
            "description": "Pemain bergerak dari sisi kanan menuju area tengah.",
            "observations": [
                "Posisi pemain berubah ke area half-space.",
                "Ruang di sisi kanan menjadi lebih terbuka."
            ],
            "confidence": "medium"
        }
    ]
}
```

Confidence digunakan untuk menunjukkan tingkat kepastian interpretasi, bukan peluang keberhasilan taktik.

Rust tidak boleh mengklaim bahwa suatu strategi pasti berhasil hanya berdasarkan koordinat.

## 7.4. Engine Processing Flow

1. Laravel Rust menerima permintaan analisis.
2. Laravel Rust memvalidasi dokumen taktik.
3. Laravel Rust mengirimkan data relevan ke Rust.
4. Rust melakukan parsing dan validasi.
5. Geometry module menghitung data spasial.
6. Movement module mengidentifikasi pola gerakan.
7. Analysis module menggabungkan konteks pemain dan bola.
8. Interpretation module menghasilkan penjelasan.
9. Rust mengembalikan hasil kepada Laravel Rust.
10. Laravel Rust meneruskan hasil kepada frontend.

## 7.5. Processing Contract

Rust menerima request JSON dan mengembalikan response JSON.

Contoh endpoint:

```text
POST /api/v1/analyze
```

Request:

```json
{
    "schemaVersion": 1,
    "players": [],
    "ball": {
        "visible": true,
        "position": {
            "x": 50,
            "y": 30
        }
    },
    "movements": []
}
```

Response:

```json
{
    "success": true,
    "engineVersion": "1.0.0",
    "interpretations": [],
    "warnings": []
}
```

Endpoint tersebut merupakan kontrak rancangan awal.

Rust tidak memiliki akses langsung ke PostgreSQL. Semua akses data aplikasi tetap melalui Laravel Rust.

---

# 8. API Architecture

## 8.1. API Design

Laravel Rust menyediakan REST API dengan prefix:

```text
/api/v1
```

Format data menggunakan JSON.

Response harus konsisten dan menggunakan HTTP status code yang sesuai.

## 8.2. API Modules

### Authentication

```text
POST   /api/v1/auth/login
POST   /api/v1/auth/logout
GET    /api/v1/auth/me
PUT    /api/v1/auth/locale
```

Lokalisasi pesan backend mengikuti header `Accept-Language` (`id` default / `en`): modul `src/i18n.rs` menerjemahkan pesan validasi, `invalid!`, 429 rate-limit, dan 403 CSRF; frontend mengirim header tersebut otomatis dari pilihan bahasa akun.

### Clubs

```text
GET    /api/v1/clubs
POST   /api/v1/clubs
GET    /api/v1/clubs/{club}
PUT    /api/v1/clubs/{club}
DELETE /api/v1/clubs/{club}
```

### Players

```text
GET    /api/v1/players
POST   /api/v1/players
GET    /api/v1/players/{player}
PUT    /api/v1/players/{player}
DELETE /api/v1/players/{player}
```

### Squad & Transfers

```text
GET    /api/v1/clubs/{club}/players
POST   /api/v1/clubs/{club}/players
PUT    /api/v1/clubs/{club}/squad
PATCH  /api/v1/clubs/{club}/players/{player_id}
DELETE /api/v1/clubs/{club}/players/{player_id}/remove

POST   /api/v1/players/{player}/transfer
GET    /api/v1/players/{player}/transfers
```

Catatan transfer: body `POST /players/{player}/transfer` hanya menerima `to_club_id` (nullable — `null` = Free Agent, lihat bagian skema `player_transfers`), `jersey_number`, dan `notes`. Klub asal diturunkan server dari keanggotaan aktif pemain.

### Formations

```text
GET    /api/v1/clubs/{club}/formations
POST   /api/v1/clubs/{club}/formations
GET    /api/v1/formations/{formation}
PUT    /api/v1/formations/{formation}
DELETE /api/v1/formations/{formation}
POST   /api/v1/formations/{formation}/duplicate
```

### Tactics

```text
GET    /api/v1/clubs/{club}/tactics
POST   /api/v1/clubs/{club}/tactics
GET    /api/v1/tactics/{tactic}
PUT    /api/v1/tactics/{tactic}
DELETE /api/v1/tactics/{tactic}
POST   /api/v1/tactics/{tactic}/duplicate
```

### Tactical Scenarios

```text
GET    /api/v1/tactics/{tactic}/scenarios
POST   /api/v1/tactics/{tactic}/scenarios
GET    /api/v1/scenarios/{scenario}
PUT    /api/v1/scenarios/{scenario}
DELETE /api/v1/scenarios/{scenario}
```

### Tactical Documents

```text
GET    /api/v1/scenarios/{scenario}/document
PUT    /api/v1/scenarios/{scenario}/document
POST   /api/v1/scenarios/{scenario}/analyze
```

### Database Browser (Read-Only)

```text
GET    /api/v1/database/tables
GET    /api/v1/database/tables/{table}/rows
```

- Hanya-baca: tidak ada endpoint yang mengubah atau menghapus data.
- `rows` menerima `?limit=` (default 50, maksimum 100) dan `?offset=` (default 0).
- Nama tabel divalidasi terhadap `information_schema.tables` (skema `public`, `BASE TABLE`) sebelum identifier di-embed ke SQL; tabel tak dikenal menghasilkan `404`.
- Nilai kolom bernama `password` selalu ditampilkan sebagai `•••` di respons.

Endpoint merupakan rancangan awal dan dapat disesuaikan selama implementasi.

## 8.3. API Security

- Seluruh endpoint pengelolaan memerlukan autentikasi.
- Request harus memiliki validasi.
- Kepemilikan resource harus diverifikasi.
- Pengguna tidak boleh mengakses klub atau dokumen yang bukan miliknya.
- Operasi sensitif menggunakan transaksi database.
- Endpoint internal Rust tidak boleh terbuka untuk akses publik.

## 8.4. Authentication Strategy

Untuk aplikasi web single-user, authentication bawaan Laravel Rust (session-based) digunakan bersama dengan authorization policy.

Rekomendasi deployment:

- Next.js dan Laravel Rust ditempatkan dalam satu parent domain.
- Frontend diakses melalui domain utama.
- API diakses melalui prefix `/api`.
- Reverse proxy meneruskan request API ke Laravel Rust.
- Cookie session menggunakan konfigurasi keamanan yang sesuai.
- CSRF protection diaktifkan untuk request yang memodifikasi data.

Dengan pendekatan ini, aplikasi tidak perlu membangun sistem autentikasi terpisah di Next.js.

---

# 9. Tactical Editor Data Flow

## 9.1. Editing Flow

Ketika pengguna membuka formasi:

1. Frontend mengambil data formasi dari Laravel Rust.
2. Tactical Canvas menampilkan lapangan dan marker pemain.
3. Pengguna menggeser pemain.
4. Editor memperbarui state lokal.
5. Pengguna dapat mengaktifkan atau menonaktifkan bola.
6. Pengguna menambahkan pergerakan, garis, dan instruksi.
7. Pengguna menyimpan dokumen.
8. Frontend mengirim konfigurasi JSON kepada Laravel Rust.
9. Laravel Rust memvalidasi struktur dokumen.
10. Laravel Rust menyimpan data ke PostgreSQL JSONB.

## 9.2. Analysis Flow

Ketika pengguna meminta interpretasi taktik:

1. Frontend mengirim permintaan analisis ke Laravel Rust.
2. Laravel Rust mengambil dokumen yang akan dianalisis.
3. Laravel Rust memvalidasi dokumen.
4. Laravel Rust mengirim data kepada Rust.
5. Rust melakukan pemrosesan.
6. Hasil dikembalikan ke Laravel Rust.
7. Laravel Rust meneruskan hasil kepada frontend.
8. Pengguna meninjau dan dapat mengedit hasil interpretasi.

Hasil interpretasi tidak boleh langsung menggantikan instruksi manual tanpa persetujuan pengguna.

## 9.3. Animation Flow

Animasi dijalankan berdasarkan daftar tahapan yang disusun pengguna.

Setiap tahapan dapat menyimpan:

- Urutan.
- Objek yang bergerak.
- Posisi awal.
- Posisi akhir.
- Durasi.
- Easing.
- Instruksi.
- Perubahan posisi bola.

Motion atau mekanisme animasi frontend digunakan untuk menampilkan pergerakan tersebut.

Rust tidak diperlukan untuk menjalankan playback animasi.

---

# 10. Data Consistency & Persistence

## 10.1. Saving Strategy

Tactical Editor menggunakan local working state.

Selama pengguna melakukan pengeditan, perubahan disimpan sementara di state frontend.

Ketika pengguna menekan Save:

1. Editor menghasilkan dokumen terbaru.
2. Dokumen divalidasi.
3. Laravel Rust memeriksa kepemilikan skenario.
4. Laravel Rust memvalidasi referensi formasi dan snapshot lineup.
5. Laravel Rust menyimpan dokumen melalui database transaction.
6. Frontend menerima konfirmasi penyimpanan.

## 10.2. Unsaved Changes

Sistem harus mendeteksi perubahan yang belum disimpan.

Ketika pengguna mencoba meninggalkan editor:

- Sistem memperingatkan adanya perubahan yang belum disimpan.
- Pengguna dapat menyimpan.
- Pengguna dapat meninggalkan halaman tanpa menyimpan.
- Pengguna dapat kembali ke editor.

## 10.3. Concurrent Modification

Walaupun aplikasi dirancang single-user, optimistic locking tetap direkomendasikan untuk mencegah perubahan lama menimpa data terbaru.

Gunakan `updated_at` atau version counter sebagai dasar pemeriksaan versi dokumen.

---

# 11. Security Architecture

Keamanan diterapkan pada seluruh lapisan.

### Frontend

- Validasi input.
- Proteksi route.
- Penanganan session.
- Tidak menyimpan kredensial sensitif.
- Tidak menganggap validasi frontend sebagai pengganti backend.

### Laravel Rust

- Authentication.
- Authorization.
- Request validation.
- CSRF protection.
- Rate limiting.
- SQL injection protection melalui parameterized query dan typed query builder.
- Validasi kepemilikan resource.
- Secure file upload.

### Rust

- Validasi input JSON.
- Pembatasan ukuran request.
- Penanganan error.
- Tidak menerima akses publik tanpa autentikasi internal.
- Tidak memiliki akses database langsung.

### PostgreSQL

- Credential database disimpan dalam environment variables.
- Database tidak diekspos secara publik.
- Backup dilakukan secara berkala.
- Hak akses database dibatasi sesuai kebutuhan.

---

# 12. Deployment Architecture

## 12.1. Deployment Components

Aplikasi dapat dijalankan menggunakan Docker untuk mempermudah konsistensi environment.

Komponen deployment:

| Service       | Description               |
| ------------- | ------------------------- |
| Web           | Next.js production server |
| API           | Laravel Rust application (satu biner) |
| Engine        | Rust tactical engine      |
| Database      | PostgreSQL                |
| Reverse Proxy | Routing dan HTTPS         |

## 12.2. Deployment Flow

```mermaid
flowchart TB
    B["Browser"]

    RP["Reverse Proxy"]

    WEB["Next.js"]
    API["Laravel Rust"]
    RUST["Rust Engine"]
    DB[("PostgreSQL")]

    B --> RP
    RP --> WEB
    RP --> API

    API <--> DB
    API <--> RUST
```

Reverse proxy mengatur routing request berdasarkan path dan konfigurasi deployment.

Rust engine hanya dapat diakses melalui jaringan internal aplikasi.

## 12.3. Environment Configuration

Masing-masing komponen memiliki environment configuration sendiri.

Contoh konfigurasi konseptual:

**Frontend**

```env
NEXT_PUBLIC_APP_URL=
API_BASE_URL=
```

**Laravel Rust**

```env
APP_ENV=
APP_KEY=
APP_URL=

DB_CONNECTION=postgres
DB_HOST=
DB_PORT=5432
DB_DATABASE=
DB_USERNAME=
DB_PASSWORD=

TACTICAL_ENGINE_URL=
TACTICAL_ENGINE_TOKEN=
```

**Rust**

```env
ENGINE_HOST=
ENGINE_PORT=
ENGINE_INTERNAL_TOKEN=
```

Nilai rahasia tidak boleh dimasukkan ke repository.

---

# 13. Testing Architecture

Pengujian dilakukan berdasarkan tanggung jawab setiap komponen.

## 13.1. Frontend Testing

Fokus:

- Component testing.
- Form validation.
- Tactical Canvas interaction.
- Drag-and-drop.
- Ball control.
- Document serialization.
- Animation playback.
- API integration.

## 13.2. Laravel Rust Testing

Fokus:

- Authentication.
- Authorization.
- Club CRUD.
- Player CRUD.
- Squad management.
- Transfer transaction.
- Formation CRUD.
- Tactical document persistence.
- JSONB validation.
- Rust integration.

## 13.3. Rust Testing

Fokus:

- Coordinate calculations.
- Distance calculations.
- Vector calculations.
- Movement classification.
- Spatial analysis.
- Ball relationship analysis.
- Tactical interpretation.
- Invalid input handling.

## 13.4. Integration Testing

Pastikan:

- Frontend dapat berkomunikasi dengan Laravel Rust.
- Laravel Rust dapat mengakses PostgreSQL.
- Laravel Rust dapat menghubungi Rust.
- Rust menghasilkan response sesuai kontrak.
- Dokumen taktik dapat disimpan dan dimuat kembali.
- Struktur dokumen kompatibel antara frontend, Laravel Rust, dan Rust.

---

# 14. Development Phases

Pengembangan dilakukan secara incremental.

## Phase 1 — Infrastructure & Foundation

- Repository initialization.
- Docker environment.
- Next.js setup.
- Laravel Rust setup.
- PostgreSQL setup.
- Rust project initialization.
- Authentication.
- API foundation.

## Phase 2 — Club Management

- Database migration.
- Club model.
- Club CRUD.
- Dashboard.
- Club detail page.

## Phase 3 — Player Management

- Player model.
- Player CRUD.
- Squad management.
- Membership relationship.
- Transfer system.
- Transfer history.

## Phase 4 — Formation Management

- Formation model.
- Formation positions.
- Default templates.
- Formation editor.
- Tactical pitch foundation.
- Save and load formation.

## Phase 5 — Tactical Workspace

- Tactical document schema.
- Tactical library.
- Player movement.
- Ball control.
- Drawing tools.
- Instructions.
- JSONB persistence.

## Phase 6 — Rust Integration

- Rust API.
- Shared data contracts.
- Geometry processing.
- Movement classification.
- Spatial analysis.
- Tactical interpretation.
- Laravel Rust integration.

## Phase 7 — Animation & Presentation

- Animation steps.
- Timeline.
- Playback controller.
- Presentation mode.
- Tactical description.

## Phase 8 — Stabilization

- Integration testing.
- Security testing.
- Performance optimization.
- Backup and restore.
- Deployment.
- User acceptance testing.

---

# 15. Future Architecture Considerations

Arsitektur harus tetap memungkinkan pengembangan berikut tanpa mengubah keseluruhan fondasi aplikasi.

### Opponent Team Visualization

Menambahkan kesebelasan lawan ke Tactical Board.

### Two-Team Tactical Analysis

Menganalisis hubungan spasial antara kedua kesebelasan.

### Advanced Tactical Engine

Mengembangkan klasifikasi gerakan dan analisis pola permainan yang lebih kompleks.

### AI-Assisted Tactical Interpretation

Mengintegrasikan AI untuk membantu menyusun penjelasan taktik berdasarkan hasil analisis terstruktur.

### Tactical Comparison

Membandingkan beberapa alternatif strategi secara visual.

### Advanced Presentation

Mengembangkan timeline, transisi, dan mekanisme presentasi taktik yang lebih kompleks.

Pengembangan tersebut tidak menjadi persyaratan MVP.

---

# 16. Final Architecture Decisions

| Area                 | Decision                 |
| -------------------- | ------------------------ |
| Application Type     | Web Application          |
| Architecture         | Modular Monorepo         |
| Frontend             | Next.js + TypeScript     |
| UI                   | Tailwind CSS + shadcn/ui |
| Tactical Canvas      | React Konva              |
| Animation            | Motion                   |
| Backend              | Laravel Rust (Axum + Tokio) |
| Database             | PostgreSQL               |
| ORM                  | Typed models (compile-time checked) |
| Tactical Engine      | Rust                     |
| Engine Communication | Internal HTTP JSON       |
| Data Format          | JSON + JSONB             |
| Authentication       | Laravel Rust built-in (session-based) |
| API Style            | REST                     |
| Deployment           | Docker + Reverse Proxy   |

## Final Architecture Direction

Football Club & Tactical Planner menggunakan Laravel Rust sebagai pusat pengelolaan aplikasi, Next.js sebagai antarmuka pengguna, PostgreSQL sebagai penyimpanan data, dan Rust sebagai tactical processing engine.

Setiap teknologi memiliki tanggung jawab yang jelas.

Laravel Rust tidak perlu menangani pemrosesan matematis yang menjadi tanggung jawab Rust. Rust tidak perlu mengelola data bisnis dan database. Next.js tidak perlu mengetahui detail internal pemrosesan backend.

Tactical Workspace menjadi komponen frontend khusus yang mengelola interaksi visual dan menghasilkan dokumen taktik terstruktur.

Dengan pendekatan tersebut, aplikasi dapat dikembangkan secara bertahap, diuji secara independen, dan diperluas tanpa harus melakukan perubahan arsitektur besar pada setiap penambahan fitur.

**End of Document.**
