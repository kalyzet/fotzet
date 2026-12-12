import { FormationsContent } from "./formations-content";

export const instant = false;

export default async function ClubFormationsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <FormationsContent id={id} />;
}
