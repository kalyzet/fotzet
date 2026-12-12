import { EditClubContent } from "./edit-content";

export const instant = false;

export default async function EditClubPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditClubContent id={id} />;
}
