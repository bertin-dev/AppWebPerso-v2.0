import { requireAdmin } from "@/lib/admin";
import { ProjectForm } from "@/components/admin/project-form";
import { AdminTitle } from "@/components/admin/ui";

export default async function NewProjectPage() {
  await requireAdmin();
  return (
    <>
      <AdminTitle title="Nouveau projet">Les captures d&apos;écran s&apos;ajoutent après la création.</AdminTitle>
      <ProjectForm />
    </>
  );
}
