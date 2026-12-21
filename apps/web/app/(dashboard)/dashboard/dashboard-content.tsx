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
import { ClubLogo } from "@/components/clubs/club-logo";
import { PlayerAvatar } from "@/components/players/player-avatar";
import { fetchClubs, type Club } from "@/lib/clubs";
import { getPlayers } from "@/lib/api/players";
import { fetchFormations } from "@/lib/formations";
import { fetchTactics } from "@/lib/tactics";
import type { Player } from "@/lib/types/player";
import { useT } from "@/lib/i18n/language-context";

export function DashboardContent() {
  const user = useUser();
  const t = useT();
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
        title={t("dashboard.welcome", { name: firstName })}
        description={t("dashboard.description")}
        actions={
          <Button render={<Link href="/clubs" />}>{t("dashboard.manageClubs")}</Button>
        }
      />

      <section aria-labelledby="stats-heading" className="mb-8">
        <h2 id="stats-heading" className="sr-only">
          {t("dashboard.statsHeading")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={Shield} label={t("dashboard.totalClubs")} value={isLoading ? "—" : clubs.length} />
          <StatCard icon={Users} label={t("dashboard.totalPlayers")} value={isLoading ? "—" : players.length} />
          <StatCard icon={Layers} label={t("dashboard.totalFormations")} value={isLoading ? "—" : formationsCount} />
          <StatCard icon={Goal} label={t("dashboard.totalTactics")} value={isLoading ? "—" : tacticsCount} />
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section
          aria-labelledby="my-clubs-heading"
          className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 id="my-clubs-heading" className="text-section font-semibold">
              {t("dashboard.myClubs")}
            </h2>
            <Button variant="ghost" size="sm" render={<Link href="/clubs" />}>
              {t("dashboard.seeAll")}
            </Button>
          </div>

          {isLoading ? (
            <div className="py-8 text-center text-sm text-muted-foreground">{t("dashboard.loadingClubs")}</div>
          ) : clubs.length === 0 ? (
            <EmptyState
              icon={Shield}
              title={t("empty.noClubsTitle")}
              description={t("empty.noClubsDesc")}
              action={<Button render={<Link href="/clubs" />}>{t("clubs.form.saveCreate")}</Button>}
            />
          ) : (
            <div className="space-y-3">
              {clubs.map((club) => {
                return (
                  <Link
                    key={club.id}
                    href={`/clubs/${club.id}`}
                    className="group flex items-center justify-between rounded-xl bg-surface p-4 transition-colors hover:bg-surface-hover ring-1 ring-border"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <ClubLogo name={club.name} logoPath={club.logo_path} />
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
              {t("dashboard.recentPlayers")}
            </h2>
            <Button variant="ghost" size="sm" render={<Link href="/players" />}>
              {t("dashboard.managePlayers")}
            </Button>
          </div>

          {isLoading ? (
            <div className="py-8 text-center text-sm text-muted-foreground">{t("dashboard.loadingPlayers")}</div>
          ) : players.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title={t("empty.noPlayersTitle")}
              description={t("empty.noPlayersDesc")}
              action={<Button render={<Link href="/players" />}>{t("dashboard.addPlayer")}</Button>}
            />
          ) : (
            <div className="space-y-3">
              {players.slice(0, 5).map((player) => (
                <div
                  key={player.id}
                  className="flex items-center justify-between rounded-xl bg-surface p-3.5 ring-1 ring-border"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <PlayerAvatar
                      name={player.name}
                      photoPath={player.photo_path}
                      size="sm"
                      className="h-9 w-9 shrink-0 ring-1 ring-border"
                    />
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
