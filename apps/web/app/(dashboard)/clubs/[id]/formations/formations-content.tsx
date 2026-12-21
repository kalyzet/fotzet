"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Copy, Move, Plus, Shield, Trash2, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchClub, type Club } from "@/lib/clubs";
import { fetchFormations, deleteFormation, duplicateFormation, updateFormation, type Formation } from "@/lib/formations";
import { FootballPitch } from "@/components/formations/football-pitch";
import { useT } from "@/lib/i18n/language-context";
import { toast } from "sonner";

type Status =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "ready"; club: Club; formations: Formation[] };

export function FormationsContent({ id }: { id: string }) {
  const t = useT();
  const [status, setStatus] = useState<Status>({ kind: "loading" });

  const load = useCallback(() => {
    Promise.all([fetchClub(id), fetchFormations(id)])
      .then(([club, formations]) => setStatus({ kind: "ready", club, formations }))
      .catch(() => setStatus({ kind: "error" }));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (formationId: number, formationName: string) => {
    if (!confirm(t("formations.deleteConfirm", { name: formationName }))) return;
    try {
      await deleteFormation(formationId);
      toast.success(t("formations.deleted"));
      load();
    } catch {
      toast.error(t("formations.deleteFailed"));
    }
  };

  const handleDuplicate = async (formationId: number) => {
    try {
      await duplicateFormation(formationId);
      toast.success(t("formations.duplicated"));
      load();
    } catch {
      toast.error(t("formations.duplicateFailed"));
    }
  };

  const handleSetDefault = async (formation: Formation) => {
    try {
      await updateFormation(formation.id, {
        name: formation.name,
        formation_code: formation.formation_code,
        description: formation.description,
        is_default: true,
      });
      toast.success(t("formations.defaultSet", { name: formation.name }));
      load();
    } catch {
      toast.error(t("formations.defaultFailed"));
    }
  };

  if (status.kind === "loading") {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (status.kind === "error") {
    return (
      <EmptyState
        icon={Shield}
        title={t("formations.loadFailedTitle")}
        description={t("formations.loadFailedDesc")}
        action={
          <Button variant="outline" render={<Link href={`/clubs/${id}`} />}>
            {t("formations.backToDetail")}
          </Button>
        }
      />
    );
  }

  const { club, formations } = status;

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        render={<Link href={`/clubs/${club.id}`} />}
        className="mb-5 -ml-2.5"
      >
        <ArrowLeft aria-hidden />
        {t("formations.backToClub", { name: club.name })}
      </Button>

      <PageHeader
        title={t("formations.title")}
        description={t("formations.description", { name: club.name })}
        actions={
          <Button render={<Link href={`/clubs/${club.id}/formations/new`} />}>
            <Plus aria-hidden />
            {t("formations.new")}
          </Button>
        }
      />

      {formations.length === 0 ? (
        <EmptyState
          icon={Move}
          title={t("empty.noFormationsTitle")}
          description={t("formations.emptyDesc")}
          action={
            <Button render={<Link href={`/clubs/${club.id}/formations/new`} />}>
              <Plus aria-hidden />
              {t("formations.new")}
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {formations.map((f) => (
            <div
              key={f.id}
              className="group relative flex flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10 transition-all hover:ring-foreground/20"
            >
              <div className="p-3 bg-surface/50 border-b border-foreground/5">
                <div className="pointer-events-none scale-95 origin-center">
                  <FootballPitch positions={f.positions} squadPlayers={[]} readOnly />
                </div>
              </div>
              <div className="flex flex-1 flex-col p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-foreground">{f.name}</h3>
                      {f.is_default && (
                        <Badge variant="secondary" className="gap-1 text-xs">
                          <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                          Default
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs font-mono text-muted-foreground mt-0.5">{f.formation_code}</p>
                  </div>
                  <Badge variant="outline">
                    {t("formations.positionCount", { count: f.positions.length })}
                  </Badge>
                </div>

                {f.description && (
                  <p className="text-xs text-muted-foreground line-clamp-2">{f.description}</p>
                )}

                <div className="mt-auto pt-3 border-t border-foreground/5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      render={<Link href={`/clubs/${club.id}/formations/${f.id}/edit`} />}
                    >
                      {t("common.edit")}
                    </Button>
                    {!f.is_default && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSetDefault(f)}
                        title={t("formations.setDefault")}
                      >
                        {t("formations.setDefault")}
                      </Button>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDuplicate(f.id)}
                      title={t("formations.duplicate")}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(f.id, f.name)}
                      className="text-destructive hover:text-destructive"
                      title={t("common.delete")}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
