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
