"use client";

import Link from "next/link";
import { ClipboardList, Layers, Shield, Users, Goal } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { useUser } from "@/components/shell/user-context";
import { EmptyState } from "@/components/shared/empty-state";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const user = useUser();
  const firstName = user.name.split(/\s+/)[0] ?? user.name;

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
          <StatCard icon={Shield} label="Total Clubs" value={0} />
          <StatCard icon={Users} label="Total Players" value={0} />
          <StatCard icon={Layers} label="Total Formations" value={0} />
          <StatCard icon={Goal} label="Total Tactical Plans" value={0} />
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
          <EmptyState
            icon={Shield}
            title="Belum ada klub"
            description="Buat klub pertama Anda untuk mulai mengelola pemain, formasi, dan taktik."
            action={<Button render={<Link href="/clubs" />}>Buat Club</Button>}
          />
        </section>

        <section
          aria-labelledby="recent-activity-heading"
          className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10"
        >
          <h2 id="recent-activity-heading" className="mb-4 text-section font-semibold">
            Recent Activity
          </h2>
          <EmptyState
            icon={ClipboardList}
            title="Belum ada aktivitas"
            description="Pemain baru, formasi yang dibuat, atau pembaruan rencana taktik akan muncul di sini."
          />
        </section>
      </div>
    </>
  );
}
