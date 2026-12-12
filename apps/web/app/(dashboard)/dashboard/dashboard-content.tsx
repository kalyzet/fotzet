"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ClipboardList, Layers, Shield, Users, Goal, ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { useUser } from "@/components/shell/user-context";
import { EmptyState } from "@/components/shared/empty-state";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { fetchClubs, logoUrl, type Club } from "@/lib/clubs";
import { getPlayers } from "@/lib/api/players";
import { fetchFormations } from "@/lib/formations";
import { fetchTactics } from "@/lib/tactics";
import type { Player } from "@/lib/types/player";

export function DashboardContent() {
  const user = useUser();
  const firstName = user.name.split(/\s+/)[0] ?? user.name;

  const [clubs, setClubs] = useState<Club[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [formationsCount, setFormationsCount] = useState(0);
  const [tacticsCount, setTacticsCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    Promise.all([
      fetchClubs().catch(() => []),
      getPlayers().catch(() => []),
    ]).then(async ([clubsData, playersData]) => {
      if (!alive) return;
      setClubs(clubsData);
      setPlayers(playersData);

      let fCount = 0;
      let tCount = 0;
      for (const club of clubsData) {
        try {
          const [formations, tactics] = await Promise.all([
            fetchFormations(club.id).catch(() => []),
            fetchTactics(club.id).catch(() => []),
          ]);
          fCount += formations.length;
          tCount += tactics.length;
        } catch {
          // ignore
        }
      }

      if (!alive) return;
      setFormationsCount(fCount);
      setTacticsCount(tCount);
      setIsLoading(false);
    });

    return () => {
      alive = false;
    };
  }, []);

  return (
    <>
      <PageHeader
        title={`Selamat datang, ${firstName}`}
        description="Ringkasan klub, pemain, formasi, dan rencana taktik Anda."
        actions={
          <Button render={<Link href="/clubs" />}>Kelola Clubs</Button>
        }
      />

      <section aria-labelledby="stats-heading" className="mb-8">
        <h2 id="stats-heading" className="sr-only">
          Overview Statistics
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={Shield} label="Total Clubs" value={isLoading ? "—" : clubs.length} />
          <StatCard icon={Users} label="Total Players" value={isLoading ? "—" : players.length} />
          <StatCard icon={Layers} label="Total Formations" value={isLoading ? "—" : formationsCount} />
          <StatCard icon={Goal} label="Total Tactical Plans" value={isLoading ? "—" : tacticsCount} />
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section
          aria-labelledby="my-clubs-heading"
          className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 id="my-clubs-heading" className="text-section font-semibold">
              My Clubs
            </h2>
            <Button variant="ghost" size="sm" render={<Link href="/clubs" />}>
              Lihat semua
            </Button>
          </div>

          {isLoading ? (
            <div className="py-8 text-center text-sm text-muted-foreground">Memuat klub…</div>
          ) : clubs.length === 0 ? (
            <EmptyState
              icon={Shield}
              title="Belum ada klub"
              description="Buat klub pertama Anda untuk mulai mengelola pemain, formasi, dan taktik."
              action={<Button render={<Link href="/clubs" />}>Buat Club</Button>}
            />
          ) : (
            <div className="space-y-3">
              {clubs.map((club) => {
                const logo = logoUrl(club.logo_path);
                return (
                  <Link
                    key={club.id}
                    href={`/clubs/${club.id}`}
                    className="group flex items-center justify-between rounded-xl bg-surface p-4 transition-colors hover:bg-surface-hover ring-1 ring-border"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-surface-elevated font-semibold text-primary ring-1 ring-border overflow-hidden">
                        {logo ? (
                          <img src={logo} alt={club.name} className="h-full w-full object-cover" />
                        ) : (
                          club.name.charAt(0)
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate font-medium text-foreground group-hover:text-primary transition-colors">
                          {club.name}
                        </h3>
                        <p className="truncate text-xs text-muted-foreground">
                          {club.country ? `${club.country} • ` : ""}{club.category}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant="outline">{club.category}</Badge>
                      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <section
          aria-labelledby="recent-activity-heading"
          className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 id="recent-activity-heading" className="text-section font-semibold">
              Recent Players
            </h2>
            <Button variant="ghost" size="sm" render={<Link href="/players" />}>
              Kelola Pemain
            </Button>
          </div>

          {isLoading ? (
            <div className="py-8 text-center text-sm text-muted-foreground">Memuat pemain…</div>
          ) : players.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="Belum ada pemain"
              description="Tambahkan pemain pertama Anda untuk membangun skuad."
              action={<Button render={<Link href="/players" />}>Tambah Pemain</Button>}
            />
          ) : (
            <div className="space-y-3">
              {players.slice(0, 5).map((player) => (
                <div
                  key={player.id}
                  className="flex items-center justify-between rounded-xl bg-surface p-3.5 ring-1 ring-border"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-elevated text-xs font-semibold text-primary ring-1 ring-border">
                      {player.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{player.name}</p>
                      <p className="text-xs text-muted-foreground">{player.primary_position}</p>
                    </div>
                  </div>
                  <Badge variant={player.status === "active" ? "default" : "outline"}>
                    {player.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
