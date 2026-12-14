"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Calendar, Flag, Hand, Goal, Move, Pencil, Shield, Users } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { DeleteClubButton } from "@/components/clubs/delete-club-button";
import { EmptyState } from "@/components/shared/empty-state";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, fetchClub, logoUrl, type Club } from "@/lib/clubs";
import { getClubPlayers } from "@/lib/api/players";
import type { Player } from "@/lib/types/player";
import { fetchFormations, type Formation } from "@/lib/formations";
import { fetchTactics, type Tactic } from "@/lib/tactics";
import { FootballPitch } from "@/components/formations/football-pitch";
import { EditSquadDialog } from "@/components/clubs/edit-squad-dialog";

type Status =
  | { kind: "loading" }
  | { kind: "error"; notFound: boolean }
  | {
      kind: "ready";
      club: Club;
      squad: Player[];
      formations: Formation[];
      tactics: Tactic[];
    };

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function ClubDetailContent({ id }: { id: string }) {
  const [status, setStatus] = useState<Status>({ kind: "loading" });
  const [editSquadOpen, setEditSquadOpen] = useState(false);

  const load = useCallback(() => {
    Promise.all([
      fetchClub(id),
      getClubPlayers(Number(id)),
      fetchFormations(id),
      fetchTactics(id),
    ])
      .then(([club, squad, formations, tactics]) =>
        setStatus({ kind: "ready", club, squad, formations, tactics })
      )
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

  const { club, squad, formations, tactics } = status;
  const logo = logoUrl(club.logo_path);

  // List sudah diurutkan backend berdasarkan updated_at DESC
  const latestTactic = tactics[0] ?? null;

  const totalPlayers = squad.length;
  const gks = squad.filter((s) => s.primary_position === "GK").length;
  const defs = squad.filter((s) => ["CB", "LB", "RB", "LWB", "RWB"].includes(s.primary_position)).length;
  const mids = squad.filter((s) => ["CM", "CDM", "CAM", "LM", "RM"].includes(s.primary_position)).length;
  const fwds = squad.filter((s) => ["ST", "LW", "RW", "CF"].includes(s.primary_position)).length;

  const defaultFormation = formations.find((f) => f.is_default) || formations[0];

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

      <div className="grid gap-6 xl:grid-cols-2 items-stretch">
        <section aria-labelledby="squad-heading" className="space-y-4 flex flex-col h-full">
          <div className="flex items-center justify-between">
            <h2 id="squad-heading" className="text-section font-semibold">
              Squad Overview
            </h2>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setEditSquadOpen(true)}>
                Edit Squad
              </Button>
              <Button variant="outline" size="sm" render={<Link href="/players" />}>
                Kelola Pemain
              </Button>
            </div>
          </div>

          <div className="grid gap-4 grid-cols-2">
            <StatCard icon={Hand} label="Goalkeepers" value={gks} />
            <StatCard icon={Shield} label="Defenders" value={defs} />
            <StatCard icon={Move} label="Midfielders" value={mids} />
            <StatCard icon={Goal} label="Forwards" value={fwds} />
          </div>

          <StatCard icon={Users} label="Total Players" value={totalPlayers} />

          <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 flex flex-col flex-1">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-sm">Daftar Pemain Skuad</h3>
              <span className="text-xs text-muted-foreground">{squad.length} pemain</span>
            </div>
            {squad.length === 0 ? (
              <p className="text-xs text-muted-foreground italic py-3 text-center">Belum ada pemain di klub ini.</p>
            ) : (
              <div className="space-y-2 flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                {squad.map((player) => (
                  <div
                    key={player.id}
                    className="flex items-center justify-between rounded-xl bg-surface p-3 ring-1 ring-border"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-elevated text-xs font-semibold text-primary ring-1 ring-border font-mono">
                        {player.jersey_number ?? player.name.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">{player.name}</p>
                        <p className="text-xs text-muted-foreground">{player.primary_position}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {player.captain_order ? (
                        <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20 font-mono">
                          C{player.captain_order}
                        </Badge>
                      ) : null}
                      <Badge variant={player.status === "active" ? "default" : "outline"} className="text-xs">
                        {player.primary_position}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <div className="space-y-6">
          <section aria-labelledby="formation-heading" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 id="formation-heading" className="text-section font-semibold">
                Formation Overview
              </h2>
              <Button variant="outline" size="sm" render={<Link href={`/clubs/${club.id}/formations`} />}>
                Kelola Formasi ({formations.length})
              </Button>
            </div>
            {defaultFormation ? (
              <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-sm">{defaultFormation.name}</h3>
                    <p className="text-xs font-mono text-muted-foreground">{defaultFormation.formation_code}</p>
                  </div>
                  <Badge variant="outline">{defaultFormation.positions.length} Posisi</Badge>
                </div>
                 <div className="pointer-events-none">
                   <FootballPitch positions={defaultFormation.positions} squadPlayers={squad} readOnly />
                 </div>
              </div>
            ) : (
              <EmptyState
                icon={Move}
                title="Belum ada formasi"
                description="Buat formasi pertama untuk klub ini."
                action={
                  <Button variant="outline" render={<Link href={`/clubs/${club.id}/formations/new`} />}>
                    Buat Formasi
                  </Button>
                }
              />
            )}
          </section>

          <section aria-labelledby="tactical-heading" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 id="tactical-heading" className="text-section font-semibold">
                Tactical Overview
              </h2>
              <Button variant="outline" size="sm" render={<Link href={`/clubs/${club.id}/tactics`} />}>
                Kelola Tactics
              </Button>
            </div>
            {latestTactic ? (
              <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-sm">{latestTactic.name}</h3>
                    <p className="text-xs text-muted-foreground">
                      {latestTactic.category} · {latestTactic.scenarios.length} scenario ·
                      Diperbarui {formatDate(latestTactic.updated_at)}
                    </p>
                  </div>
                  <Badge variant="outline" className="shrink-0">
                    Terakhir
                  </Badge>
                </div>
                {latestTactic.description ? (
                  <p className="line-clamp-2 text-xs text-muted-foreground">
                    {latestTactic.description}
                  </p>
                ) : null}
                <Button
                  variant="outline"
                  size="sm"
                  render={
                    <Link href={`/clubs/${club.id}/tactics/${latestTactic.id}/workspace`} />
                  }
                >
                  Buka Workspace
                </Button>
              </div>
            ) : (
              <EmptyState
                icon={Goal}
                title="Belum ada tactical plan"
                description="Rencana taktik terakhir yang dibuat atau diperbarui akan muncul di sini."
                action={
                  <Button variant="outline" render={<Link href={`/clubs/${club.id}/tactics`} />}>
                    Buat Tactical Plan
                  </Button>
                }
              />
            )}
          </section>
        </div>
      </div>

      <EditSquadDialog
        open={editSquadOpen}
        onOpenChange={setEditSquadOpen}
        clubId={club.id}
        squad={squad}
        onSuccess={load}
      />
    </>
  );
}
