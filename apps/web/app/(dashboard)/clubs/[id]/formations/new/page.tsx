import { NewFormationContent } from "./new-formation-content";

export const instant = false;

export default async function NewFormationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <NewFormationContent id={id} />;
}
