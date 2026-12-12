import { TacticalWorkspaceContent } from "./workspace-content";

export const instant = false;

export default async function TacticalWorkspacePage({
  params,
}: {
  params: Promise<{ id: string; tacticId: string }>;
}) {
  const { id, tacticId } = await params;
  return <TacticalWorkspaceContent id={id} tacticId={tacticId} />;
}
