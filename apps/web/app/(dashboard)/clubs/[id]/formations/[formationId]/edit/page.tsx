import { EditFormationContent } from "./edit-formation-content";

export const instant = false;

export default async function EditFormationPage({
  params,
}: {
  params: Promise<{ id: string; formationId: string }>;
}) {
  const { id, formationId } = await params;
  return <EditFormationContent id={id} formationId={formationId} />;
}
