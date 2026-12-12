import { TacticsContent } from "./tactics-content";

export const instant = false;

export default async function ClubTacticsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TacticsContent id={id} />;
}
