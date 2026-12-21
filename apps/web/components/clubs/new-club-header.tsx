"use client";

import { PageHeader } from "@/components/shell/page-header";
import { useT } from "@/lib/i18n/language-context";

/** Header halaman Buat Club — client karena teksnya mengikuti locale. */
export function NewClubHeader() {
  const t = useT();
  return (
    <PageHeader
      title={t("clubs.new.title")}
      description={t("clubs.new.description")}
    />
  );
}
