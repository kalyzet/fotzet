import { PageHeader } from "@/components/shell/page-header";
import { ClubForm } from "@/components/clubs/club-form";

export const instant = false;

export default function NewClubPage() {
  return (
    <>
      <PageHeader
        title="Buat Club"
        description="Isi data klub Anda. Kategori bersifat bebas dan bisa dibuat sendiri."
      />
      <ClubForm />
    </>
  );
}
