import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, getProjects } from "@/lib/data";
import { PLATFORMS } from "@/lib/site";
import { mediaUrl } from "@/lib/supabase/env";
import { formatDate } from "@/components/ui";

const PLACEHOLDER = "__aucun-projet__";

export async function generateStaticParams() {
  const projects = await getProjects();
  // Cache Components exige au moins un paramètre
  return projects.length ? projects.map((p) => ({ slug: p.slug })) : [{ slug: PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/portfolio/[slug]">): Promise<Metadata> {
  const project = await getProject((await params).slug);
  if (!project) return { title: "Projet introuvable" };
  const cover = mediaUrl(project.project_images?.[0]?.path);
  return {
    title: project.title,
    description: project.description.slice(0, 160),
    openGraph: cover ? { images: [cover] } : undefined,
  };
}

export default async function ProjectPage({ params }: PageProps<"/portfolio/[slug]">) {
  const project = await getProject((await params).slug);
  if (!project) notFound();

  const specs: [string, string | null][] = [
    ["Plateforme", PLATFORMS[project.platform].label],
    ["Cadre", project.kind === "freelance" ? "Freelance" : "Entreprise"],
    ["Client / structure", project.company],
    ["Type de client", project.client_type],
    ["Secteur", project.activity],
    ["Ville", project.city],
    ["Poste occupé", project.position],
    ["Service", project.department],
    ["Début", project.started_on ? formatDate(project.started_on, { month: "long", year: "numeric" }) : null],
    ["Langages", project.languages],
    ["Frameworks", project.frameworks],
    ["Outils", project.tools],
    ["IDE", project.ide],
    ["Base de données", project.dbms],
    ["Méthode d'analyse", project.analysis_method],
    ["Architecture", project.architecture],
    ["Déploiement", project.deployment],
    ["Taille", project.size_mb ? `${project.size_mb} Mo` : null],
  ];
  const images = project.project_images ?? [];

  return (
    <article>
      <header className="border-b border-border bg-surface">
        <div className="container-page py-12 sm:py-16">
          <Link href="/portfolio" className="text-sm text-muted hover:text-text">
            ← Portfolio
          </Link>
          <p className="eyebrow mt-6">{PLATFORMS[project.platform].label}</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">{project.title}</h1>
          {project.company && <p className="mt-3 text-lg text-muted">{project.company}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            {project.url && (
              <a href={project.url} target="_blank" rel="noopener noreferrer" className="btn-primary">
                Voir le projet ↗
              </a>
            )}
            {project.source_url && (
              <a href={project.source_url} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                Code source ↗
              </a>
            )}
          </div>
        </div>
      </header>

      <div className="container-page grid gap-12 py-12 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0">
          <h2 className="text-xl font-semibold">Travaux effectués</h2>
          <div className="mt-3 whitespace-pre-line text-muted">{project.description}</div>

          {project.features.length > 0 && (
            <>
              <h2 className="mt-10 text-xl font-semibold">Fonctionnalités</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {project.features.map((f) => (
                  <li key={f} className="flex gap-2 text-sm">
                    <span className="text-brand" aria-hidden>
                      ✓
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
            </>
          )}

          {images.length > 0 && (
            <>
              <h2 className="mt-10 text-xl font-semibold">Captures d&apos;écran</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {images.map((img, i) => (
                  <a
                    key={img.id}
                    href={mediaUrl(img.path)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card relative block aspect-[16/10] overflow-hidden"
                  >
                    <Image
                      src={mediaUrl(img.path)!}
                      alt={img.alt ?? `${project.title} — capture ${i + 1}`}
                      fill
                      sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                      className="object-cover object-top transition hover:scale-[1.02]"
                    />
                  </a>
                ))}
              </div>
            </>
          )}
        </div>

        <aside className="card h-fit p-6 lg:sticky lg:top-24">
          <h2 className="font-semibold">Fiche technique</h2>
          <dl className="mt-4 grid gap-3 text-sm">
            {specs
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs text-muted">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
          </dl>
        </aside>
      </div>
    </article>
  );
}
