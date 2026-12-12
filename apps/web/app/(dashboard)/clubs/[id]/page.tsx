import { ClubDetailContent } from "./club-detail-content";

export const instant = false;

export default async function ClubDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ClubDetailContent id={id} />;
}
