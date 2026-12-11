# Fotzet — Football Club & Tactical Planner

Aplikasi web perencanaan taktik sepak bola: kelola klub, pemain, formasi, dan susunan taktik di atas tactical board interaktif.

## Stack

| Komponen       | Teknologi                          |
| -------------- | ---------------------------------- |
| Frontend       | Next.js + TypeScript + Tailwind    |
| Backend        | Laravel Rust (Axum + Tokio)        |
| Tactical Engine| Rust (service terpisah)            |
| Database       | PostgreSQL (relasional + JSONB)    |

## Struktur

```text
apps/
├── web/      # Next.js frontend
└── api/      # Laravel Rust backend
services/
└── tactical-engine/   # Rust tactical processing engine
docs/         # PRD, DESIGN, ARCHITECTURE, MVP changelog
```

## Dokumen

- `archive\PRD.md` — kebutuhan produk & roadmap
- `archive\DESIGN.md` — UI/UX & design tokens
- `docs/ARCHITECTURE.md` — arsitektur sistem & database
- `TODO.md` — checklist kerja (hidup)

## Development

Development berjalan **tanpa Docker** — seluruh komponen di environment lokal.

```bash
# Frontend
cd apps/web && pnpm install && pnpm dev

# Backend
cd apps/api && laravel dev

# Database (PostgreSQL lokal)
psql -U postgres -c "CREATE DATABASE fotzet;"
```

Prasyarat: Node.js 22 LTS, Rust 1.99+, Laravel CLI, PostgreSQL 17.
