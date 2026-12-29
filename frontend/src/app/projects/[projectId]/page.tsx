import { ProjectDetailShell } from "@/features/projects/ProjectDetailShell";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <ProjectDetailShell projectId={projectId} />;
}
