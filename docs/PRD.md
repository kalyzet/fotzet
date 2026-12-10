# Product Requirements Document (PRD)

# Football Club & Tactical Planner

**Document Type:** Product Requirements Document
**Project Name:** Fotzet
**Project Category:** Web Application  
**Product Status:** Planned  
**Version:** 1.0.0

---

## 1. Product Overview

### 1.1. Background

Fotzet merupakan aplikasi berbasis web yang dirancang untuk membantu pelatih sepak bola dalam mengelola klub, mengorganisasi skuad pemain, menyusun formasi, serta merancang strategi permainan melalui visualisasi lapangan sepak bola interaktif berbahasa indonesia.

Aplikasi ini berfokus pada kebutuhan manajemen klub dan perencanaan taktik sepak bola. Pelatih dapat mengelola beberapa klub dalam satu akun, mengatur daftar pemain, melakukan perpindahan pemain antarklub, membuat berbagai formasi, serta menyusun instruksi taktik berdasarkan pergerakan pemain secara manual.

Salah satu fitur utama aplikasi adalah Tactical Workspace, yaitu editor visual yang memungkinkan pelatih menggerakkan pemain, mengatur posisi bola, menggambar arah pergerakan, menambahkan instruksi, dan menyusun animasi untuk menjelaskan strategi permainan.

Aplikasi juga menyediakan interpretasi taktik berbasis data visual sehingga rancangan pelatih dapat diterjemahkan menjadi penjelasan tertulis yang lebih mudah dipahami.

### 1.2. Product Vision

Menjadi platform manajemen klub dan perencanaan taktik sepak bola yang membantu pelatih mengelola skuad, merancang strategi permainan, serta menyampaikan instruksi taktis secara visual dan sistematis.

### 1.3. Product Objectives

1. Menyediakan sistem pengelolaan banyak klub dalam satu akun.
2. Mempermudah pengelolaan profil dan komposisi pemain.
3. Menyediakan sistem perpindahan pemain antarklub.
4. Memungkinkan pelatih membuat dan menyimpan berbagai formasi.
5. Menyediakan Tactical Workspace untuk merancang pergerakan pemain dan bola.
6. Menghasilkan interpretasi tertulis berdasarkan rancangan visual taktik.
7. Menyediakan sarana presentasi taktik yang mudah dipahami pemain dan staf pelatih.

---

## 2. Product Scope

### 2.1. Target Users

Target pengguna utama:

- Pelatih sepak bola.
- Asisten pelatih.
- Analis sepak bola.
- Pengelola atau administrator klub.

Penggunaan aplikasi pada tahap awal difokuskan pada satu pengguna utama yang mengelola seluruh data dan aktivitas klub melalui satu akun.

### 2.2. Platform

Aplikasi dikembangkan sebagai web application yang dapat diakses melalui browser desktop dan laptop.

Antarmuka dirancang dengan pendekatan desktop-first, khususnya untuk Tactical Workspace yang membutuhkan ruang kerja luas.

Dukungan browser mobile dapat disediakan untuk kebutuhan melihat informasi dan presentasi, tetapi pengeditan taktik kompleks bukan prioritas utama.

### 2.3. Scope Limitations

Versi awal aplikasi memiliki batasan berikut:

- Hanya mendukung sepak bola 11 lawan 11.
- Tactical Board hanya menampilkan kesebelasan milik klub sendiri.
- Belum menyediakan visualisasi kesebelasan lawan.
- Tidak menyediakan simulasi pertandingan otomatis.
- Tidak menggunakan bot atau AI pemain yang mengambil keputusan sendiri.
- Tidak menyediakan sistem kompetisi dan klasemen.
- Tidak menyediakan sistem ekonomi atau finansial klub.
- Tidak menyediakan registrasi anggota, kolaborasi antarakun, atau pembagian akses workspace.
- Tidak menyediakan sistem scouting dan pencarian pemain eksternal.

---

## 3. System Architecture Overview

Arsitektur aplikasi menggunakan pemisahan tanggung jawab antara frontend, backend utama, dan tactical processing engine.

### 3.1. Technology Stack

| Component            | Technology       |
| -------------------- | ---------------- |
| Frontend             | Next.js          |
| Programming Language | TypeScript       |
| UI Styling           | Tailwind CSS     |
| UI Components        | shadcn/ui        |
| Tactical Canvas      | React Konva      |
| Animation            | Motion           |
| Main Backend         | Laravel Rust     |
| Tactical Engine      | Rust             |
| Database             | PostgreSQL       |
| ORM                  | Laravel Rust typed models |
| API Communication    | REST API         |
| API Documentation    | OpenAPI          |
| Frontend Validation  | Zod              |

### 3.2. Component Responsibilities

**Next.js**

Bertanggung jawab terhadap seluruh antarmuka aplikasi, termasuk dashboard, pengelolaan klub, pemain, formasi, Tactical Workspace, dan presentasi taktik.

**Laravel Rust**

Menjadi backend utama yang mengelola autentikasi, business logic, validasi data, CRUD, pengelolaan hubungan antardata, serta komunikasi dengan PostgreSQL. Berjalan sebagai satu biner native (Axum + Tokio), tanpa runtime PHP.

**Rust**

Menjadi tactical processing engine yang menangani pemrosesan spasial dan interpretasi pergerakan pemain.

Tanggung jawab Rust meliputi:

- Analisis perubahan koordinat pemain.
- Klasifikasi jenis pergerakan.
- Analisis jarak dan hubungan posisi pemain.
- Analisis hubungan posisi pemain dengan bola.
- Pemrosesan instruksi taktik.
- Menghasilkan data interpretasi taktik terstruktur.

Rust tidak bertanggung jawab terhadap rendering antarmuka, animasi UI, atau pengelolaan database utama.

**PostgreSQL**

Menjadi penyimpanan utama seluruh data aplikasi, termasuk data relasional dan dokumen taktik berbasis JSONB.

### 3.3. Communication Flow

1. Pengguna melakukan interaksi melalui Next.js.
2. Frontend mengirimkan permintaan ke Laravel Rust melalui REST API.
3. Laravel Rust melakukan validasi dan memproses business logic.
4. Data disimpan atau diambil dari PostgreSQL.
5. Jika diperlukan analisis taktik, Laravel Rust mengirimkan data terkait ke Rust.
6. Rust memproses data dan mengembalikan hasil terstruktur.
7. Laravel Rust mengirimkan hasil kepada frontend untuk ditampilkan.

---

## 4. Functional Requirements

## 4.1. Authentication & User Management

Sistem menyediakan autentikasi untuk satu pengguna utama.

Fitur:

- Login.
- Logout.
- Pengelolaan profil akun.
- Pengelolaan kredensial.
- Proteksi halaman dan API berdasarkan autentikasi.

Tidak diperlukan sistem registrasi anggota klub maupun multi-user collaboration pada versi awal.

## 4.2. Dashboard

Dashboard menjadi halaman utama setelah pengguna berhasil login.

Informasi yang ditampilkan:

- Jumlah klub yang dikelola.
- Jumlah keseluruhan pemain.
- Ringkasan jumlah pemain setiap klub.
- Daftar klub yang baru dikelola.
- Formasi yang terakhir dibuat.
- Taktik yang terakhir diperbarui.
- Aktivitas terbaru.

Dashboard juga menyediakan akses cepat menuju pengelolaan klub dan Tactical Workspace.

## 4.3. Club Management

Sistem memungkinkan pengguna membuat dan mengelola banyak klub secara independen.

Fitur:

- Membuat klub.
- Melihat daftar klub.
- Mengubah informasi klub.
- Menghapus klub.
- Mengelola identitas klub.
- Mengelola logo klub.
- Mengatur kategori atau kelompok umur secara custom.

Data klub meliputi:

- Nama klub.
- Logo.
- Deskripsi.
- Negara atau wilayah.
- Kategori tim.
- Tahun pembentukan (opsional).
- Informasi tambahan.

Kategori tim tidak dibatasi pada kategori permanen. Pengguna dapat menentukan sendiri kategori seperti Senior, U-17, U-15, Akademi, atau kategori lainnya.

Setiap klub memiliki ruang pengelolaan skuad, formasi, dan taktik masing-masing.

## 4.4. Player Management

Sistem menyediakan pengelolaan data pemain secara terpusat.

### Player Profile

Informasi pemain meliputi:

- Nama lengkap.
- Foto pemain.
- Tanggal lahir.
- Tinggi badan.
- Berat badan.
- Nomor punggung.
- Posisi utama.
- Posisi alternatif.
- Kaki dominan.
- Deskripsi.
- Atribut pemain (opsional).

### Squad Management

Fitur:

- Menambahkan pemain ke klub.
- Menghapus pemain dari skuad.
- Melihat seluruh anggota skuad.
- Mengelompokkan pemain berdasarkan posisi.
- Mencari dan memfilter pemain.
- Mengubah informasi pemain.
- Melihat status keanggotaan klub.

Posisi pemain menggunakan kategori sepak bola, seperti:

- Goalkeeper.
- Defender.
- Midfielder.
- Forward.

Posisi spesifik dapat mencakup GK, CB, LB, RB, CDM, CM, CAM, LM, RM, LW, RW, dan ST.

### Player Transfer

Sistem memungkinkan perpindahan pemain antarklub yang dikelola dalam akun yang sama.

Fitur:

- Memilih pemain yang akan dipindahkan.
- Menentukan klub asal.
- Menentukan klub tujuan.
- Mengonfirmasi perpindahan.
- Memperbarui keanggotaan pemain.
- Menyimpan riwayat transfer.

Perpindahan pemain tidak membuat identitas pemain baru. Identitas pemain tetap sama dan hanya hubungan keanggotaan klub yang berubah.

Riwayat perpindahan harus tetap tersedia untuk kebutuhan penelusuran.

## 4.5. Formation Management

Formation Management merupakan modul khusus untuk membuat dan mengelola formasi dasar klub.

### Formation Library

Pengguna dapat:

- Membuat formasi baru.
- Melihat daftar formasi.
- Mengedit formasi.
- Menggandakan formasi.
- Menghapus formasi.
- Menentukan formasi utama.
- Menyimpan beberapa variasi formasi dalam satu klub.

### Default Formations

Sistem menyediakan beberapa formasi sepak bola umum sebagai template awal.

Contoh:

- 4-3-3.
- 4-4-2.
- 4-2-3-1.
- 3-5-2.
- 3-4-3.
- 5-3-2.
- 4-1-4-1.

Template dapat digunakan sebagai titik awal dan dimodifikasi sesuai kebutuhan pelatih.

### Custom Formation Editor

Editor memungkinkan pengguna mengatur susunan pemain melalui lapangan sepak bola 2D.

Fitur:

- Menampilkan lapangan.
- Menambahkan pemain ke posisi.
- Menggeser posisi pemain secara manual.
- Mengubah susunan pemain.
- Mengganti pemain yang digunakan.
- Menghapus pemain dari lineup.
- Menyimpan konfigurasi posisi.

Setiap formasi menyimpan konfigurasi lineup yang terdiri dari maksimal sebelas pemain.

Formasi dasar tidak menyimpan instruksi pergerakan taktis atau animasi. Hal tersebut dikelola melalui modul Tactical Management.

## 4.6. Tactical Management

Tactical Management merupakan modul terpisah dari Formation Management.

Modul ini digunakan untuk membuat berbagai strategi dan instruksi permainan berdasarkan formasi atau susunan pemain awal.

### Tactical Library

Fitur:

- Membuat taktik baru.
- Melihat daftar taktik.
- Mengedit taktik.
- Menggandakan taktik.
- Menghapus taktik.
- Mengelompokkan taktik berdasarkan kategori.
- Menambahkan deskripsi.
- Menyimpan beberapa alternatif strategi.

Kategori taktik dapat dibuat secara custom.

Contoh:

- Attacking.
- Defensive.
- Build-up.
- High Press.
- Counter Attack.
- Defensive Transition.
- Attacking Transition.

### Tactical Workspace

Tactical Workspace merupakan editor visual utama untuk merancang strategi.

Komponen utama:

**A. Tactical Pitch**

Menampilkan lapangan sepak bola dari tampilan atas.

Fitur:

- Lapangan 2D.
- Area permainan.
- Garis lapangan.
- Penanda posisi pemain.
- Penanda bola.
- Zoom dan pengaturan tampilan.

**B. Player Editor**

Pengguna dapat:

- Menggeser pemain secara manual.
- Mengatur posisi awal dan posisi tujuan.
- Memilih pemain tertentu.
- Mengatur pergerakan individual.
- Menambahkan instruksi.
- Mengatur jalur pergerakan.

**C. Ball Control**

Bola memiliki kontrol visibilitas On/Off.

Ketika aktif, pengguna dapat:

- Menampilkan bola.
- Menyembunyikan bola.
- Menggeser posisi bola.
- Mengatur titik awal dan tujuan bola.
- Menggambar jalur operan.
- Menambahkan perpindahan bola dalam urutan animasi.

Ketika bola dinonaktifkan, objek bola tidak ditampilkan dalam presentasi taktik.

**D. Movement & Drawing Tools**

Sistem menyediakan alat untuk menggambarkan instruksi permainan.

Contohnya:

- Panah pergerakan pemain.
- Garis operan.
- Pergerakan diagonal.
- Overlapping run.
- Underlapping run.
- Zona permainan.
- Area pressing.
- Penanda target.
- Catatan dan anotasi.

Jenis objek dapat dikembangkan sesuai kebutuhan.

**E. Tactical Instructions**

Setiap pemain atau objek dapat diberikan instruksi yang menjelaskan maksud pergerakannya.

Contoh:

- Winger bergerak ke area tengah.
- Fullback melakukan overlapping.
- Striker bergerak membuka ruang.
- Midfielder mengisi ruang kosong.
- Pemain melakukan pressing terhadap area tertentu.

Instruksi dapat dibuat secara manual maupun dihasilkan melalui sistem interpretasi taktik.

### Tactical Interpretation

Sistem menyediakan fitur penerjemahan rancangan visual menjadi penjelasan tertulis.

Proses:

1. Sistem membaca konfigurasi posisi awal pemain.
2. Sistem membaca posisi tujuan pemain.
3. Sistem mengidentifikasi jenis pergerakan.
4. Sistem menganalisis hubungan posisi pemain dengan pemain lain.
5. Sistem memperhitungkan posisi dan pergerakan bola apabila diaktifkan.
6. Sistem menghasilkan interpretasi taktik.
7. Pengguna dapat meninjau dan mengedit hasil penjelasan.

Interpretasi harus didasarkan pada data visual dan instruksi yang tersedia.

Sistem tidak boleh menganggap maksud pelatih sebagai fakta apabila tidak cukup informasi untuk menyimpulkannya.

### Tactical Scenarios

Setiap taktik dapat memiliki beberapa alternatif skenario.

Contoh:

Satu formasi 4-3-3 dapat memiliki:

- Build-up Variation A.
- Build-up Variation B.
- High Press Variation.
- Defensive Transition Variation.

Setiap skenario memiliki konfigurasi visual, instruksi, dan urutan animasi tersendiri.

## 4.7. Tactical Animation & Presentation

Sistem menyediakan mekanisme presentasi untuk menjelaskan taktik kepada pemain atau staf pelatih.

### Animation Editor

Pengguna dapat menyusun urutan gerakan secara manual.

Fitur:

- Menentukan posisi awal.
- Menentukan posisi tujuan.
- Menambahkan tahapan pergerakan.
- Mengatur urutan gerakan.
- Mengatur durasi animasi.
- Mengatur jeda antartahapan.
- Mengedit dan menghapus tahapan.

Animasi dijalankan berdasarkan instruksi yang telah disusun oleh pengguna.

Tidak terdapat pengambilan keputusan otomatis oleh bot atau simulasi perilaku pemain.

### Presentation Mode

Fitur:

- Tampilan fullscreen.
- Menyembunyikan elemen editor.
- Menampilkan lapangan dan objek taktik.
- Memutar animasi.
- Pause dan resume.
- Next step.
- Previous step.
- Menampilkan instruksi per tahapan.
- Menampilkan deskripsi taktik.

Tujuan utama fitur ini adalah membantu pelatih mengomunikasikan strategi permainan secara visual.

## 4.8. Data Export & Backup

Sistem menyediakan kemampuan untuk mengekspor dan mengamankan data.

Fitur yang direncanakan:

- Ekspor data pemain.
- Ekspor data klub.
- Ekspor informasi formasi.
- Ekspor dokumen taktik.
- Backup data aplikasi.
- Restore data dari backup.

Format ekspor dapat mencakup JSON, CSV, PDF, atau format lain sesuai kebutuhan masing-masing modul.

---

## 5. Data Architecture Requirements

Database menggunakan PostgreSQL dengan pendekatan relational database dan JSONB.

### 5.1. Core Entities

| Entity                | Description                           |
| --------------------- | ------------------------------------- |
| users                 | Informasi akun                        |
| clubs                 | Data klub                             |
| players               | Identitas pemain                      |
| club_players          | Relasi pemain dan klub                |
| player_transfers      | Riwayat perpindahan pemain            |
| formations            | Data formasi                          |
| formation_positions   | Koordinat posisi pemain dalam formasi |
| tactics               | Identitas dokumen taktik              |
| tactical_scenarios    | Skenario alternatif                   |
| tactical_documents    | Konfigurasi visual taktik             |
| tactical_instructions | Instruksi taktik                      |
| animation_steps       | Urutan animasi                        |

### 5.2. Data Relationship

- Satu user dapat mengelola banyak klub.
- Satu klub memiliki banyak pemain melalui club_players.
- Satu pemain dapat memiliki banyak riwayat keanggotaan.
- Satu klub dapat memiliki banyak formasi.
- Satu formasi memiliki sejumlah konfigurasi posisi pemain.
- Satu klub dapat memiliki banyak taktik.
- Satu taktik dapat memiliki beberapa skenario.
- Setiap skenario menyimpan konfigurasi visual tersendiri.
- Setiap taktik dapat memiliki banyak instruksi dan tahapan animasi.

### 5.3. Tactical Document Storage

Dokumen visual Tactical Workspace disimpan menggunakan PostgreSQL JSONB.

Data yang dapat disimpan:

- Identitas formasi referensi.
- Snapshot lineup.
- Koordinat pemain.
- Koordinat bola.
- Visibilitas bola.
- Objek pergerakan.
- Jalur operan.
- Anotasi.
- Instruksi.
- Urutan animasi.
- Konfigurasi tampilan.

Dokumen taktik memiliki version field untuk menjaga kompatibilitas struktur data di masa depan.

Setiap taktik harus memiliki snapshot lineup tersendiri agar perubahan pada template formasi tidak secara otomatis mengubah dokumen taktik yang telah dibuat.

---

## 6. Non-Functional Requirements

### 6.1. Performance

- Dashboard dan halaman CRUD harus responsif.
- Interaksi Tactical Board harus terasa lancar.
- Drag-and-drop tidak boleh menyebabkan seluruh halaman melakukan reload.
- Penyimpanan taktik harus efisien.
- Pemrosesan Rust tidak boleh menghambat interaksi editor.
- Operasi berat dapat dijalankan secara asynchronous apabila diperlukan.

### 6.2. Reliability

- Data tidak boleh berubah tanpa tindakan pengguna.
- Perpindahan pemain harus dilakukan secara transaksional.
- Dokumen taktik harus dapat disimpan dan dibuka kembali dengan konfigurasi yang konsisten.
- Kegagalan pemrosesan taktik tidak boleh menghilangkan data editor.
- Operasi penghapusan harus mempertimbangkan hubungan antardata.

### 6.3. Security

- Seluruh halaman pengelolaan harus memerlukan autentikasi.
- API harus memvalidasi kepemilikan data.
- Input harus divalidasi di backend.
- Password harus di-hash.
- API harus memiliki proteksi terhadap akses tidak sah.
- Dokumen taktik harus divalidasi berdasarkan skema yang ditentukan.

### 6.4. Maintainability

- Frontend, backend, dan tactical engine memiliki tanggung jawab terpisah.
- Struktur kode harus modular.
- API memiliki dokumentasi.
- Database menggunakan migration.
- Struktur JSONB memiliki versi skema.
- Tactical engine memiliki pengujian unit dan integrasi.

### 6.5. Usability

- Antarmuka mudah dipahami pelatih.
- Navigasi pengelolaan klub dan taktik harus jelas.
- Tactical Workspace harus menyediakan ruang kerja yang luas.
- Penggunaan warna dan simbol harus konsisten.
- Interaksi visual harus intuitif.
- Presentasi taktik harus mudah digunakan tanpa harus memahami mekanisme editor.

---

## 7. UI/UX Requirements

Aplikasi menggunakan desain modern dengan pendekatan dashboard management.

### 7.1. Design Direction

- Desktop-first.
- Clean dan modern.
- Navigasi sidebar.
- Komponen UI konsisten.
- Animasi ringan dan smooth.
- Informasi ditampilkan secara terstruktur.
- Tactical Board menjadi area kerja utama dengan ruang visual luas.

### 7.2. Main Navigation

Struktur navigasi utama:

1. Dashboard.
2. Clubs.
3. Players.
4. Formations.
5. Tactics.
6. Settings.

Halaman detail klub memiliki navigasi internal untuk informasi klub, skuad, formasi, dan taktik.

### 7.3. Tactical Workspace Layout

Layout editor dirancang dengan tiga area utama:

**Player Sidebar**

Menampilkan daftar pemain yang tersedia dan informasi pemain.

**Tactical Canvas**

Menampilkan lapangan, marker pemain, bola, garis, panah, dan seluruh objek taktik.

**Inspector Panel**

Menampilkan properti objek yang sedang dipilih, seperti posisi, instruksi, pergerakan, dan konfigurasi animasi.

---

## 8. Development Roadmap

Pengembangan dilakukan secara bertahap untuk menjaga stabilitas dan menghindari kompleksitas yang tidak diperlukan pada tahap awal.

### Phase 1 — Foundation

- Project initialization.
- Database configuration.
- Authentication.
- Dashboard.
- Main navigation.
- API foundation.

### Phase 2 — Club Management

- CRUD klub.
- Kategori klub custom.
- Informasi klub.
- Club detail workspace.

### Phase 3 — Player Management

- CRUD pemain.
- Player profile.
- Squad management.
- Player position.
- Player transfer.
- Transfer history.

### Phase 4 — Formation Management

- Formation library.
- Default formation templates.
- Custom formation editor.
- Player placement.
- Formation persistence.
- Formation duplication.

### Phase 5 — Tactical Workspace

- Tactical library.
- Tactical canvas.
- Player drag-and-drop.
- Ball visibility and movement.
- Drawing tools.
- Movement configuration.
- Tactical document persistence.

### Phase 6 — Tactical Engine

- Rust engine initialization.
- Spatial analysis.
- Movement classification.
- Ball and player relationship analysis.
- Tactical interpretation.
- Laravel Rust integration.

### Phase 7 — Animation & Presentation

- Animation timeline.
- Movement sequencing.
- Playback controls.
- Presentation mode.
- Tactical description display.

### Phase 8 — Finalization

- Data export.
- Backup and restore.
- Performance optimization.
- Security testing.
- Integration testing.
- User acceptance testing.

---

## 9. MVP Definition

MVP merupakan versi pertama yang sudah dapat digunakan untuk kebutuhan utama pelatih.

### Must Have

- Login dan dashboard.
- Multi-club management.
- Player management.
- Squad management.
- Player transfer.
- Default formation templates.
- Custom formation editor.
- Multiple formations per club.
- Tactical library.
- Interactive Tactical Board.
- Manual player movement.
- Ball On/Off.
- Manual ball movement.
- Drawing tools.
- Tactical document persistence.
- Basic tactical instructions.

### Should Have

- Tactical interpretation.
- Animation timeline.
- Presentation mode.
- Multiple tactical scenarios.
- Tactical duplication.
- Data export.

### Future Development

- Opponent team visualization.
- Two-team tactical analysis.
- More advanced tactical interpretation.
- Advanced tactical replay.
- Tactical comparison.
- Additional football formats.
- Advanced analytical metrics.

---

## 10. MVP Acceptance Criteria

MVP dianggap berhasil apabila:

1. Pengguna dapat login dan mengakses dashboard.
2. Pengguna dapat membuat serta mengelola beberapa klub.
3. Setiap klub memiliki data skuad yang terpisah.
4. Pengguna dapat membuat, mengedit, dan memindahkan pemain antarklub.
5. Pengguna dapat membuat beberapa formasi dalam satu klub.
6. Pengguna dapat mengubah posisi pemain pada lapangan.
7. Pengguna dapat membuat dokumen taktik berdasarkan formasi.
8. Pengguna dapat menggeser pemain secara manual dalam Tactical Workspace.
9. Pengguna dapat mengaktifkan dan menonaktifkan bola.
10. Pengguna dapat memindahkan bola dan menggambar arah pergerakan.
11. Pengguna dapat menambahkan instruksi taktik.
12. Dokumen taktik dapat disimpan dan dibuka kembali tanpa kehilangan konfigurasi.
13. Perubahan template formasi tidak merusak taktik yang sudah tersimpan.
14. Pengguna dapat membuat beberapa alternatif taktik dalam satu klub.

---

## 11. Product Development Principles

Pengembangan proyek mengikuti prinsip berikut:

1. **Modular Architecture:** setiap modul memiliki tanggung jawab yang jelas.
2. **Data Integrity:** relasi antardata harus konsisten.
3. **Visual-first Tactical Planning:** perancangan taktik mengutamakan interaksi visual.
4. **Manual Tactical Control:** seluruh pergerakan pemain ditentukan oleh pelatih.
5. **Separation of Concerns:** Laravel Rust menangani business logic, sedangkan Rust engine menangani tactical processing.
6. **Incremental Development:** fitur kompleks dikembangkan setelah fondasi sebelumnya stabil.
7. **Backward Compatibility:** perubahan struktur dokumen taktik harus mempertimbangkan data yang sudah tersimpan.
8. **Usability over Complexity:** fitur harus membantu pekerjaan pelatih, bukan menambah beban penggunaan.

---

## 12. Final Product Direction

Football Club & Tactical Planner berfokus pada dua kebutuhan utama:

**Club Management**

Mengelola klub, identitas pemain, komposisi skuad, dan perpindahan pemain.

**Tactical Management**

Membuat formasi, menyusun lineup, merancang pergerakan pemain dan bola, menghasilkan instruksi taktik, serta mempresentasikan strategi secara visual.

Produk ini bukan game simulasi sepak bola dan bukan Football Manager.

Aplikasi merupakan alat bantu profesional bagi pelatih untuk mengorganisasi tim, menuangkan pemikiran taktis, dan menyampaikan strategi permainan secara lebih sistematis.

**End of Document.**
