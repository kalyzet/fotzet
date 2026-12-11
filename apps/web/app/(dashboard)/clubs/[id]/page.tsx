"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { ArrowLeft, Calendar, Flag, Hand, Goal, Move, Pencil, Shield, Users } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { DeleteClubButton } from "@/components/clubs/delete-club-button";
import { EmptyState } from "@/components/shared/empty-state";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, fetchClub, logoUrl, type Club } from "@/lib/clubs";

type Status =
  | { kind: "loading" }
  | { kind: "error"; notFound: boolean }
  | { kind: "ready"; club: Club };

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function ClubDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [status, setStatus] = useState<Status>({ kind: "loading" });

  const load = useCallback(() => {
    fetchClub(id)
      .then((club) => setStatus({ kind: "ready", club }))
      .catch((error: unknown) => {
        const notFound =
          typeof error === "object" && error !== null && "status" in error && error.status === 404;
        setStatus({ kind: "error", notFound: Boolean(notFound) });
      });
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (status.kind === "loading") {
    return (
      <div role="status" aria-label="Memuat club" className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-8 w-56" />
            <Skeleton className="h-4 w-80 max-w-full" />
          </div>
          <Skeleton className="h-8 w-36" />
        </div>
        <div className="grid gap-6 xl:grid-cols-2">
          <Skeleton className="h-56 rounded-2xl" />
          <Skeleton className="h-56 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (status.kind === "error") {
    return (
      <>
        <Button
          variant="ghost"
          size="sm"
          render={<Link href="/clubs" />}
          className="mb-5 -ml-2.5"
        >
          <ArrowLeft aria-hidden />
          Kembali ke Clubs
        </Button>
        <EmptyState
          icon={Shield}
          title={status.notFound ? "Club tidak ditemukan" : "Gagal memuat club"}
          description={
            status.notFound
              ? "Club ini mungkin sudah dihapus atau bukan milik Anda."
              : "Tidak dapat terhubung ke server. Periksa lalu coba lagi."
          }
          action={
            <Button variant="outline" render={<Link href="/clubs" />}>
              Lihat Semua Club
            </Button>
          }
        />
      </>
    );
  }

  const { club } = status;
  const logo = logoUrl(club.logo_path);

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        render={<Link href="/clubs" />}
        className="mb-5 -ml-2.5"
      >
        <ArrowLeft aria-hidden />
        Kembali ke Clubs
      </Button>

      <PageHeader
        title={club.name}
        description={club.description ?? undefined}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              render={<Link href={`/clubs/${club.id}/edit`} />}
            >
              <Pencil aria-hidden />
              Edit Club
            </Button>
            <DeleteClubButton clubId={club.id} clubName={club.name} />
          </div>
        }
      />

      <div className="mb-7 flex flex-wrap items-center gap-4 rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={logo}
            alt={`Logo ${club.name}`}
            className="h-16 w-16 shrink-0 rounded-2xl object-cover ring-1 ring-foreground/10"
          />
        ) : (
          <span
            aria-hidden
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-surface-hover text-xl font-semibold text-primary"
          >
            {initials(club.name)}
          </span>
        )}
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">{club.category}</Badge>
            {club.country && (
              <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                <Flag aria-hidden className="h-3.5 w-3.5" />
                {club.country}
              </span>
            )}
            {club.founded_year && (
              <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                <Calendar aria-hidden className="h-3.5 w-3.5" />
                Berdiri {club.founded_year}
              </span>
            )}
          </div>
          <p className="text-xs text-text-muted">
            Terakhir diperbarui {formatDate(club.updated_at)}
          </p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section aria-labelledby="squad-heading" className="space-y-4">
          <h2 id="squad-heading" className="text-section font-semibold">
            Squad Overview
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard icon={Users} label="Total Players" value={0} />
            <StatCard icon={Hand} label="Goalkeepers" value={0} />
            <StatCard icon={Shield} label="Defenders" value={0} />
            <StatCard icon={Move} label="Midfielders" value={0} />
            <StatCard icon={Goal} label="Forwards" value={0} />
          </div>
        </section>

        <div className="space-y-6">
          <section aria-labelledby="formation-heading" className="space-y-4">
            <h2 id="formation-heading" className="text-section font-semibold">
              Formation Overview
            </h2>
            <EmptyState
              icon={Move}
              title="Belum ada formasi"
              description="Formasi terakhir yang Anda gunakan akan muncul di sini."
            />
          </section>

          <section aria-labelledby="tactical-heading" className="space-y-4">
            <h2 id="tactical-heading" className="text-section font-semibold">
              Tactical Overview
            </h2>
            <EmptyState
              icon={Goal}
              title="Belum ada tactical plan"
              description="Rencana taktik terakhir yang dibuat atau diperbarui akan muncul di sini."
            />
          </section>
        </div>
      </div>
    </>
  );
}
