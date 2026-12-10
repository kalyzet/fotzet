"use client";

import { Shield } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

export default function ClubsPage() {
  return (
    <>
      <PageHeader
        title="Clubs"
        description="Seluruh klub yang Anda kelola, lengkap dengan pemain, formasi, dan rencana taktiknya."
        actions={<Button disabled>Buat Club</Button>}
      />
      <EmptyState
        icon={Shield}
        title="Belum ada klub"
        description="Buat klub pertama Anda untuk mulai mengelola pemain, formasi, dan taktik."
        action={
          <Button disabled title="Pengelolaan klub hadir pada fase berikutnya">
            Buat Club
          </Button>
        }
      />
    </>
  );
}
