# AGENTS.md — Panduan Pengembangan & Perubahan untuk AI / Agent

Dokumen ini berisi panduan, standar, dan instruksi operasional bagi AI agent atau developer yang melakukan pengembangan atau perubahan kode pada proyek **Fotzet** (Football Club & Tactical Planner).

---

## 1. Panduan Arsitektur & Teknologi

- **Frontend (`apps/web`):** Next.js (App Router), TypeScript, Tailwind CSS 4, shadcn/ui.
- **Backend (`apps/api`):** Laravel Rust (Axum + Tokio), PostgreSQL, typed models & migrations.
- **Tactical Engine (`services/tactical-engine`):** Rust microservice untuk analisis spasial dan interpretasi taktik (`POST /api/v1/analyze`).
- **Dokumentasi Utama:**
  - `archive\PRD.md` — Product Requirements Document & Roadmap.
  - `archive\DESIGN.md` — Panduan Desain UI/UX & Tokens.
  - `docs/ARCHITECTURE.md` — Arsitektur sistem, skema database, dan kontrak JSONB.
  - `TODO.md` — Tracker progres implementasi.
  - `docs/MVP.md` — Changelog rilis produk.

---

## 2. Aturan Pengembangan & Perubahan Kode

1. **Ikuti Konvensi yang Ada:** Pelajari struktur file, pola penamaan, dan gaya penulisan kode di sekitarnya (Laravel Rust handlers/models, Next.js components/pages).
2. **Verifikasi Tes & Build:**
   - Backend Rust: Jalankan `cargo test --jobs 1` (di direktori `apps/api`) untuk memastikan seluruh unit dan feature test lolos.
   - Frontend Next.js: Jalankan `npm run build` (di direktori `apps/web`) untuk memastikan tidak ada error TypeScript atau kompilasi.
3. **Pencatatan Changelog (`docs/MVP.md`):**
   - Setiap kali ada penambahan fitur besar, perubahan arsitektur, atau rilis baru, **wajib** mencatat perubahan tersebut ke dalam `docs/MVP.md` sebagai entri changelog yang terstruktur.
4. **Pembaruan Dokumen:**
   - Perubahan keputusan yang berdampak pada arsitektur atau desain harus dicerminkan pada `docs/ARCHITECTURE.md`, `archive\DESIGN.md`, atau `archive\PRD.md` sesuai kebutuhan.

---

## 3. Aturan Proteksi Data User (WAJIB)

1. **Dilarang menghapus atau menimpa data user.** Jangan pernah menjalankan `migrate:fresh`, `db:seed`, `truncate`, `DROP TABLE`, `delete_all`, atau perintah apapun yang mereset/menghapus isi database yang berisi data user — **tanpa izin eksplisit dari user**.
2. **Seeder sudah dihapus secara sederhana.** `database/seeders/` tidak ada lagi dan wiring di `src/lib.rs` sudah dilepas; `db:seed` / `migrate:fresh --seed` seharusnya gagal. Jangan mengembalikan seeder kecuali diminta user secara eksplisit.
3. **Backup sebelum aksi berisiko.** Sebelum melakukan aksi apa pun yang berpotensi mengubah data secara destruktif, buat backup dulu lewat fitur **Pengaturan → Backup Data** (atau `pg_dump` manual).
4. **Perintah database yang aman:** `migrate` (menambah migrasi baru saja), `migrate:status`, dan backup/restore lewat UI `/settings`. Itu saja.
