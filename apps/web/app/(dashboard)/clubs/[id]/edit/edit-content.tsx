"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Shield } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { ClubForm } from "@/components/clubs/club-form";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchClub, type Club } from "@/lib/clubs";
import { useT } from "@/lib/i18n/language-context";

type Status =
  | { kind: "loading" }
  | { kind: "error"; notFound: boolean }
  | { kind: "ready"; club: Club };

export function EditClubContent({ id }: { id: string }) {
  const t = useT();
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
      <div role="status" aria-label={t("clubs.detail.loadingAria")} className="space-y-5">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-72 max-w-full" />
        <Skeleton className="h-72 max-w-2xl rounded-2xl" />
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
          {t("clubs.detail.back")}
        </Button>
        <EmptyState
          icon={Shield}
          title={status.notFound ? t("clubs.detail.notFoundTitle") : t("empty.loadFailedTitle")}
          description={
            status.notFound ? t("clubs.detail.notFoundDesc") : t("empty.loadFailedDesc")
          }
          action={
            <Button variant="outline" render={<Link href="/clubs" />}>
              {t("clubs.detail.seeAllClubs")}
            </Button>
          }
        />
      </>
    );
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        render={<Link href={`/clubs/${status.club.id}`} />}
        className="mb-5 -ml-2.5"
      >
        <ArrowLeft aria-hidden />
        {t("clubs.edit.back")}
      </Button>
      <PageHeader
        title={t("clubs.edit.title")}
        description={t("clubs.edit.description", { name: status.club.name })}
      />
      <ClubForm club={status.club} />
    </>
  );
}
