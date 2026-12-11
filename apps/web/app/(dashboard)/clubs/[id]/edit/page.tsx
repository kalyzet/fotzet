"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { ArrowLeft, Shield } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { ClubForm } from "@/components/clubs/club-form";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchClub, type Club } from "@/lib/clubs";

type Status =
  | { kind: "loading" }
  | { kind: "error"; notFound: boolean }
  | { kind: "ready"; club: Club };

export default function EditClubPage({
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
      <div role="status" aria-label="Memuat club" className="space-y-5">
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

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        render={<Link href={`/clubs/${status.club.id}`} />}
        className="mb-5 -ml-2.5"
      >
        <ArrowLeft aria-hidden />
        Kembali ke Club
      </Button>
      <PageHeader
        title="Edit Club"
        description={`Perbarui data ${status.club.name}.`}
      />
      <ClubForm club={status.club} />
    </>
  );
}
