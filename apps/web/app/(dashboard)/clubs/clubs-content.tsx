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
import { useLanguage, useT, type MessageKey } from "@/lib/i18n/language-context";
import { dateTag } from "@/lib/i18n/dates";

type Status =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "ready"; clubs: Club[] };

const SORT_KEYS = {
  updated_desc: "clubs.sort.updated_desc",
  updated_asc: "clubs.sort.updated_asc",
  name_asc: "clubs.sort.name_asc",
  name_desc: "clubs.sort.name_desc",
} as const satisfies Record<string, MessageKey>;

export function ClubsContent() {
  const t = useT();
  const { locale } = useLanguage();
  const [status, setStatus] = useState<Status>({ kind: "loading" });
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("updated_desc");

  const sortOptions = useMemo(
    () =>
      Object.entries(SORT_KEYS).map(([value, key]) => ({
        value,
        label: t(key),
      })),
    [t],
  );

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
      { value: "", label: t("clubs.allCategories") },
      ...categories.map((value) => ({ value, label: value })),
    ],
    [categories, t],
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
          return a.name.localeCompare(b.name, dateTag(locale));
        case "name_desc":
          return b.name.localeCompare(a.name, dateTag(locale));
        default:
          return b.updated_at.localeCompare(a.updated_at);
      }
    });
    return list;
  }, [clubs, query, category, sort, locale]);

  const hasActiveFilters = Boolean(query.trim() || category);

  return (
    <>
      <PageHeader
        title={t("clubs.title")}
        description={t("clubs.description")}
        actions={
          <Button render={<Link href="/clubs/new" />}>
            <Plus aria-hidden />
            {t("clubs.form.saveCreate")}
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
              placeholder={t("clubs.searchPlaceholder")}
              className="h-9 pl-8"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label={t("clubs.searchAria")}
            />
          </div>

          <Select
            items={categoryOptions}
            value={category}
            onValueChange={(value) => setCategory(value ?? "")}
          >
            <SelectTrigger size="sm" aria-label={t("clubs.filterCategory")}>
              <SlidersHorizontal aria-hidden className="text-muted-foreground" />
              <SelectValue placeholder={t("clubs.allCategories")} />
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
            items={sortOptions}
            value={sort}
            onValueChange={(value) => setSort(value ?? "updated_desc")}
          >
            <SelectTrigger size="sm" aria-label={t("clubs.sortAria")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((option) => (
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
          aria-label={t("clubs.loadingAria")}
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
            title={t("empty.loadFailedTitle")}
            description={t("empty.loadFailedDesc")}
            action={
              <Button variant="outline" onClick={reload}>
                {t("common.retry")}
              </Button>
            }
          />
        </div>
      )}

      {status.kind === "ready" && clubs.length === 0 && (
        <EmptyState
          icon={Shield}
          title={t("empty.noClubsTitle")}
          description={t("empty.noClubsDesc")}
          action={
            <Button render={<Link href="/clubs/new" />}>
              <Plus aria-hidden />
              {t("clubs.form.saveCreate")}
            </Button>
          }
        />
      )}

      {status.kind === "ready" && clubs.length > 0 && filtered.length === 0 && (
        <EmptyState
          icon={Search}
          title={t("clubs.noMatchTitle")}
          description={t("clubs.noMatchDesc")}
          action={
            hasActiveFilters ? (
              <Button
                variant="outline"
                onClick={() => {
                  setQuery("");
                  setCategory("");
                }}
              >
                {t("clubs.resetFilter")}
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
