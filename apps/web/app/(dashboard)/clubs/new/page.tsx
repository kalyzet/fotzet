import { ClubForm } from "@/components/clubs/club-form";
import { NewClubHeader } from "@/components/clubs/new-club-header";

export const instant = false;

export default function NewClubPage() {
  return (
    <>
      <NewClubHeader />
      <ClubForm />
    </>
  );
}
