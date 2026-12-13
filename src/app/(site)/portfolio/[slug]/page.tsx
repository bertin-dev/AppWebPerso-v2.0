import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { getProject, getProjects } from "@/lib/data";
import { PLATFORMS, site } from "@/lib/site";
import { mediaUrl } from "@/lib/supabase/env";
import { IconArrowLeft, IconArrowRight, IconArrowUpRight, IconCheck, PLATFORM_ICONS } from "@/components/icons";
import { Lightbox } from "@/components/lightbox";
import { JsonLd } from "@/components/json-ld";
import { ShareButtons } from "@/components/share-buttons";
import { formatDate, projectImageTransition, techList } from "@/components/ui";

const PLACEHOLDER = "__aucun-projet__";

export async function generateStaticParams() {
  const projects = await getProjects();
  // Cache Components exige au moins un paramètre
  return projects.length ? projects.map((p) => ({ slug: p.slug })) : [{ slug: PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/portfolio/[slug]">): Promise<Metadata> {
  const project = await getProject((await params).slug);
  if (!project) return { title: "Projet introuvable" };
  const stack = techList(project.languages, project.frameworks, project.dbms);
  return {
    title: project.seo_title || `${project.title} — ${PLATFORMS[project.platform].label}`,
    description: project.seo_description || (project.challenge ?? project.description).replace(/\s+/g, " ").slice(0, 155),
    keywords: stack,
    alternates: { canonical: `/portfolio/${project.slug}` },
    openGraph: { type: "article", locale: "fr_FR", siteName: site.name, url: `/portfolio/${project.slug}`, title: project.title },
  };
}

export default async function ProjectPage({ params }: PageProps<"/portfolio/[slug]">) {
  const { slug } = await params;
  const [project, all] = await Promise.all([getProject(slug), getProjects()]);
  if (!project) notFound();

  const Icon = PLATFORM_ICONS[project.platform];
  const images = project.project_images ?? [];
  const cover = mediaUrl(images[0]?.path);
  const stack = techList(project.languages, project.frameworks, project.dbms, project.tools);
  const results = (project.results ?? "")
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
  const idx = all.findIndex((p) => p.id === project.id);
  const prev = idx > 0 ? all[idx - 1] : null;
  const next = idx >= 0 && idx < all.length - 1 ? all[idx + 1] : null;

  const specs: [string, string | null][] = [
    ["Cadre", project.kind === "freelance" ? "Freelance" : "Entreprise"],
    ["Client / structure", project.company],
    ["Type de client", project.client_type],
    ["Secteur", project.activity],
    ["Ville", project.city],
    ["Poste occupé", project.position],
    ["Service", project.department],
    ["Début", project.started_on ? formatDate(project.started_on, { month: "long", year: "numeric" }) : null],
    ["IDE", project.ide],
    ["Méthode d'analyse", project.analysis_method],
    ["Architecture", project.architecture],
    ["Déploiement", project.deployment],
    ["Taille", project.size_mb ? `${project.size_mb} Mo` : null],
  ];

  return (
    <article>
      {/* -------------------------------------------------------------- En-tête */}
      <header className="bg-grid relative overflow-hidden border-b border-navy/70">
        <div aria-hidden className="absolute -top-40 right-0 h-80 w-[40rem] rounded-full bg-brand/15 blur-3xl" />
        <div className="container-page relative grid items-center gap-10 py-12 lg:grid-cols-[1fr_1.1fr] lg:py-16">
          <div>
            <Link href="/portfolio" className="flex w-fit items-center gap-2 text-sm text-muted transition hover:text-white">
              <IconArrowLeft className="size-4" /> Portfolio
            </Link>
            <p className="eyebrow animate-in mt-8">
              <Icon className="size-3.5" /> {PLATFORMS[project.platform].label}
            </p>
            <h1 className="title-caps animate-in mt-4 text-4xl text-balance sm:text-5xl" style={{ "--i": 1 } as React.CSSProperties}>
              {project.title}
            </h1>
            {project.company && (
              <p className="animate-in mt-3 text-lg text-muted" style={{ "--i": 2 } as React.CSSProperties}>
                {[project.company, project.city].filter(Boolean).join(" · ")}
              </p>
            )}
            {stack.length > 0 && (
              <ul className="animate-in mt-6 flex flex-wrap gap-2" style={{ "--i": 3 } as React.CSSProperties} aria-label="Technologies">
                {stack.map((t) => (
                  <li key={t} className="rounded-md border border-navy bg-black/25 px-2 py-1 font-mono text-xs text-brand-strong">
                    {t}
                  </li>
                ))}
              </ul>
            )}
            {(project.url || project.source_url) && (
              <div className="animate-in mt-8 flex flex-wrap gap-3" style={{ "--i": 4 } as React.CSSProperties}>
                {project.url && (
                  <a href={project.url} target="_blank" rel="noopener noreferrer" className="btn-primary">
                    Voir le projet <IconArrowUpRight className="size-4" />
                  </a>
                )}
                {project.source_url && (
                  <a href={project.source_url} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                    Code source <IconArrowUpRight className="size-4" />
                  </a>
                )}
              </div>
            )}
            <ShareButtons
              url={`${site.url}/portfolio/${project.slug}`}
              title={project.title}
              text={project.seo_description || project.description}
              className="animate-in mt-6"
            />
          </div>
          {cover && (
            <ViewTransition name={projectImageTransition(project.id)} share="morph" default="none">
              <div className="ring-glow rounded-2xl">
                <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-navy bg-surface-2 shadow-[0_30px_80px_-30px_rgb(36_135_199/0.6)]">
                  <Image src={cover} alt={images[0]?.alt ?? project.title} fill priority sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover object-top" />
                </div>
              </div>
            </ViewTransition>
          )}
        </div>
      </header>

      {/* -------------------------------------------------------------- Contenu */}
      <div className="container-page grid gap-12 py-14 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0">
          {(project.challenge || project.solution || results.length > 0) && (
            <section className="reveal mb-14" aria-label="Étude de cas">
              <p className="eyebrow">Étude de cas</p>
              <div className="mt-6 grid gap-5 md:grid-cols-2">
                {project.challenge && (
                  <div className="card p-6">
                    <h2 className="title-caps text-xl">Le défi</h2>
                    <p className="mt-3 text-[15px] leading-relaxed whitespace-pre-line text-text/85">{project.challenge}</p>
                  </div>
                )}
                {project.solution && (
                  <div className="card p-6">
                    <h2 className="title-caps text-xl">La solution</h2>
                    <p className="mt-3 text-[15px] leading-relaxed whitespace-pre-line text-text/85">{project.solution}</p>
                  </div>
                )}
              </div>
              {results.length > 0 && (
                <div className="card mt-5 border-success/40 p-6">
                  <h2 className="title-caps text-xl">
                    Les <span className="text-gradient">résultats</span>
                  </h2>
                  <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                    {results.map((r) => (
                      <li key={r} className="flex gap-3 text-[15px]">
                        <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-success/20 text-success">
                          <IconCheck className="size-3.5" />
                        </span>
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}
          <section className="reveal">
            <p className="eyebrow">Mission</p>
            <h2 className="title-caps mt-3 text-2xl">Travaux effectués</h2>
            <div className="mt-4 text-[15px] leading-relaxed whitespace-pre-line text-text/85">{project.description}</div>
          </section>

          {project.features.length > 0 && (
            <section className="reveal mt-14">
              <p className="eyebrow">Périmètre</p>
              <h2 className="title-caps mt-3 text-2xl">Fonctionnalités</h2>
              <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {project.features.map((f) => (
                  <li key={f} className="flex gap-3 rounded-lg border border-navy/60 bg-black/15 p-3 text-sm">
                    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand/20 text-brand-strong">
                      <IconCheck className="size-3.5" />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {images.length > 0 && (
            <section className="reveal mt-14">
              <p className="eyebrow">Galerie</p>
              <h2 className="title-caps mt-3 text-2xl">
                Captures d&apos;écran <span className="font-mono text-sm text-muted">({images.length})</span>
              </h2>
              <div className="mt-6">
                <Lightbox
                  images={images.map((img, i) => ({ src: mediaUrl(img.path)!, alt: img.alt ?? `${project.title} — capture ${i + 1}` }))}
                  className="grid gap-4 sm:grid-cols-2"
                  thumbClassName="aspect-[16/10]"
                  sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                  objectPosition="object-top"
                />
              </div>
            </section>
          )}
        </div>

        <aside className="card h-fit p-6 lg:sticky lg:top-24">
          <h2 className="title-caps text-lg">Fiche technique</h2>
          <div className="rule-gradient mt-3" />
          <dl className="mt-5 grid gap-4 text-sm">
            {specs
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k}>
                  <dt className="font-mono text-[10px] tracking-widest text-muted uppercase">{k}</dt>
                  <dd className="mt-0.5 text-text">{v}</dd>
                </div>
              ))}
          </dl>
          <Link href={`/services/${project.platform}`} className="btn-primary mt-8 w-full">
            Un projet similaire ?
          </Link>
        </aside>
      </div>

      {/* --------------------------------------------------- Projet précédent / suivant */}
      {(prev || next) && (
        <nav aria-label="Autres projets" className="container-page grid gap-4 sm:grid-cols-2">
          {prev ? (
            <Link href={`/portfolio/${prev.slug}`} className="card card-hover group p-5">
              <span className="flex items-center gap-2 font-mono text-xs text-muted">
                <IconArrowLeft className="size-4 transition group-hover:-translate-x-1" /> Précédent
              </span>
              <span className="mt-2 block font-bold text-white [font-variant:small-caps]">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={`/portfolio/${next.slug}`} className="card card-hover group p-5 text-right">
              <span className="flex items-center justify-end gap-2 font-mono text-xs text-muted">
                Suivant <IconArrowRight className="size-4 transition group-hover:translate-x-1" />
              </span>
              <span className="mt-2 block font-bold text-white [font-variant:small-caps]">{next.title}</span>
            </Link>
          )}
        </nav>
      )}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: project.title,
          description: project.seo_description || project.challenge || project.description,
          url: `${site.url}/portfolio/${project.slug}`,
          image: cover,
          dateCreated: project.started_on ?? undefined,
          keywords: stack.join(", "),
          genre: PLATFORMS[project.platform].label,
          creator: { "@type": "Person", name: site.name, url: site.url },
          sourceOrganization: project.company ? { "@type": "Organization", name: project.company } : undefined,
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Accueil", item: site.url },
            { "@type": "ListItem", position: 2, name: "Portfolio", item: `${site.url}/portfolio` },
            { "@type": "ListItem", position: 3, name: project.title, item: `${site.url}/portfolio/${project.slug}` },
          ],
        }}
      />
    </article>
  );
}
