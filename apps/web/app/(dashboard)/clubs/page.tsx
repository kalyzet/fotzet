"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Search, Shield, SlidersHorizontal } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { ClubCard, ClubCardSkeleton } from "@/components/clubs/club-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { fetchClubs, type Club } from "@/lib/clubs";

type Status =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "ready"; clubs: Club[] };

const SORT_OPTIONS = [
  { value: "updated_desc", label: "Terbaru diperbarui" },
  { value: "updated_asc", label: "Terlama diperbarui" },
  { value: "name_asc", label: "Nama A–Z" },
  { value: "name_desc", label: "Nama Z–A" },
];

export default function ClubsPage() {
  const [status, setStatus] = useState<Status>({ kind: "loading" });
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("updated_desc");

  const load = useCallback(() => {
    fetchClubs()
      .then((clubs) => setStatus({ kind: "ready", clubs }))
      .catch(() => setStatus({ kind: "error" }));
  }, []);

  const reload = useCallback(() => {
    setStatus({ kind: "loading" });
    load();
  }, [load]);

  useEffect(() => {
    load();
  }, [load]);

  const clubs = useMemo(
    () => (status.kind === "ready" ? status.clubs : []),
    [status],
  );

  const categories = useMemo(
    () => [...new Set(clubs.map((club) => club.category))].sort(),
    [clubs],
  );

  const categoryOptions = useMemo(
    () => [
      { value: "", label: "Semua kategori" },
      ...categories.map((value) => ({ value, label: value })),
    ],
    [categories],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = clubs.filter((club) => {
      if (q && !club.name.toLowerCase().includes(q) && !club.description?.toLowerCase().includes(q)) {
        return false;
      }
      if (category && club.category !== category) return false;
      return true;
    });
    list = [...list].sort((a, b) => {
      switch (sort) {
        case "updated_asc":
          return a.updated_at.localeCompare(b.updated_at);
        case "name_asc":
          return a.name.localeCompare(b.name, "id");
        case "name_desc":
          return b.name.localeCompare(a.name, "id");
        default:
          return b.updated_at.localeCompare(a.updated_at);
      }
    });
    return list;
  }, [clubs, query, category, sort]);

  const hasActiveFilters = Boolean(query.trim() || category);

  return (
    <>
      <PageHeader
        title="Clubs"
        description="Seluruh klub yang Anda kelola, lengkap dengan pemain, formasi, dan rencana taktiknya."
        actions={
          <Button render={<Link href="/clubs/new" />}>
            <Plus aria-hidden />
            Buat Club
          </Button>
        }
      />

      {status.kind === "ready" && clubs.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <div className="relative min-w-56 flex-1 sm:max-w-xs">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              placeholder="Cari club…"
              className="h-9 pl-8"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Cari club"
            />
          </div>

          <Select
            items={categoryOptions}
            value={category}
            onValueChange={(value) => setCategory(value ?? "")}
          >
            <SelectTrigger size="sm" aria-label="Filter kategori">
              <SlidersHorizontal aria-hidden className="text-muted-foreground" />
              <SelectValue placeholder="Semua kategori" />
            </SelectTrigger>
            <SelectContent>
              {categoryOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            items={SORT_OPTIONS}
            value={sort}
            onValueChange={(value) => setSort(value ?? "updated_desc")}
          >
            <SelectTrigger size="sm" aria-label="Urutkan">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {status.kind === "loading" && (
        <div
          role="status"
          aria-label="Memuat daftar club"
          className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
        >
          {Array.from({ length: 6 }, (_, index) => (
            <ClubCardSkeleton key={index} />
          ))}
        </div>
      )}

      {status.kind === "error" && (
        <div className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
          <EmptyState
            icon={Shield}
            title="Gagal memuat club"
            description="Tidak dapat terhubung ke server. Periksa lalu coba lagi."
            action={
              <Button variant="outline" onClick={reload}>
                Coba Lagi
              </Button>
            }
          />
        </div>
      )}

      {status.kind === "ready" && clubs.length === 0 && (
        <EmptyState
          icon={Shield}
          title="Belum ada klub"
          description="Buat klub pertama Anda untuk mulai mengelola pemain, formasi, dan taktik."
          action={
            <Button render={<Link href="/clubs/new" />}>
              <Plus aria-hidden />
              Buat Club
            </Button>
          }
        />
      )}

      {status.kind === "ready" && clubs.length > 0 && filtered.length === 0 && (
        <EmptyState
          icon={Search}
          title="Tidak ada club yang cocok"
          description="Ubah kata kunci pencarian atau filter kategori Anda."
          action={
            hasActiveFilters ? (
              <Button
                variant="outline"
                onClick={() => {
                  setQuery("");
                  setCategory("");
                }}
              >
                Reset Filter
              </Button>
            ) : undefined
          }
        />
      )}

      {status.kind === "ready" && filtered.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((club) => (
            <ClubCard key={club.id} club={club} />
          ))}
        </div>
      )}
    </>
  );
}
