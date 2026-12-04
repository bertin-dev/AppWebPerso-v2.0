import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { addProjectImages, deleteProject, deleteProjectImage, moveProjectImage, saveProjectImageAlt } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin";
import { mediaUrl } from "@/lib/supabase/env";
import type { Project } from "@/lib/types";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { ImageUploader } from "@/components/admin/image-uploader";
import { ProjectForm } from "@/components/admin/project-form";
import { AdminTitle, Saved } from "@/components/admin/ui";

export default async function EditProjectPage({ params, searchParams }: PageProps<"/admin/projets/[id]">) {
  const { db } = await requireAdmin();
  const id = Number((await params).id);
  const { ok } = await searchParams;
  const { data } = await db.from("projects").select("*, project_images(id, project_id, path, alt, sort_order)").eq("id", id).maybeSingle();
  if (!data) notFound();
  const project = data as Project;
  const images = [...(project.project_images ?? [])].sort((a, b) => a.sort_order - b.sort_order);

  return (
    <>
      <AdminTitle title={project.title}>
        <Link href={`/portfolio/${project.slug}`} target="_blank" className="text-brand hover:underline">
          /portfolio/{project.slug} ↗
        </Link>
      </AdminTitle>
      <Saved show={ok === "1"} />
      {!("challenge" in project) && (
        <p className="mb-6 rounded-lg bg-accent/10 px-3 py-2 text-sm text-accent">
          Exécutez <code>supabase/migrations/20261205000000_features.sql</code> dans Supabase (SQL Editor) avant d&apos;enregistrer : les
          champs « Étude de cas » et « Référencement » en ont besoin.
        </p>
      )}

      <section className="card mb-6 p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold">Captures d&apos;écran ({images.length})</h2>
          <ImageUploader folder="projects" multiple onUploaded={addProjectImages.bind(null, project.id)} />
        </div>
        {images.length === 0 && <p className="text-sm text-muted">Aucune image. La première image sert de vignette.</p>}
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {images.map((img, i) => (
            <li key={img.id} className="overflow-hidden rounded-lg border border-border">
              <div className="relative aspect-[16/10] bg-surface-2">
                <Image src={mediaUrl(img.path)!} alt="" fill sizes="200px" className="object-cover object-top" />
                {i === 0 && <span className="chip absolute top-1 left-1">Vignette</span>}
              </div>
              <form action={saveProjectImageAlt} className="flex gap-1 p-1">
                <input type="hidden" name="id" value={img.id} />
                <input
                  name="alt"
                  defaultValue={img.alt ?? ""}
                  placeholder="Texte alternatif"
                  aria-label="Texte alternatif (description de l'image pour Google et l'accessibilité)"
                  className="input h-8 min-w-0 flex-1 px-2 text-xs"
                />
                <button className="btn-secondary px-2 py-1 text-xs" aria-label="Enregistrer le texte alternatif">
                  OK
                </button>
              </form>
              <div className="flex items-center justify-between gap-1 p-1">
                <div className="flex gap-1">
                  <form action={moveProjectImage}>
                    <input type="hidden" name="id" value={img.id} />
                    <input type="hidden" name="dir" value="up" />
                    <button className="btn-secondary px-2 py-1" disabled={i === 0} aria-label="Monter">
                      ←
                    </button>
                  </form>
                  <form action={moveProjectImage}>
                    <input type="hidden" name="id" value={img.id} />
                    <input type="hidden" name="dir" value="down" />
                    <button className="btn-secondary px-2 py-1" disabled={i === images.length - 1} aria-label="Descendre">
                      →
                    </button>
                  </form>
                </div>
                <form action={deleteProjectImage}>
                  <input type="hidden" name="id" value={img.id} />
                  <ConfirmButton className="btn-danger px-2 py-1" message="Supprimer cette image ?">
                    ✕
                  </ConfirmButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <ProjectForm project={project} />

      <form action={deleteProject} className="mt-10 border-t border-border pt-6">
        <input type="hidden" name="id" value={project.id} />
        <ConfirmButton message="Supprimer définitivement ce projet et ses images ?">Supprimer le projet</ConfirmButton>
      </form>
    </>
  );
}
