import type { Metadata } from "next";
import { getProjects } from "@/lib/data";
import { PLATFORMS } from "@/lib/site";
import { EmptyState, PageHeader, ProjectCard } from "@/components/ui";

export const metadata: Metadata = {
  title: "Portfolio",
  description: "Réalisations en entreprise et en freelance : applications web, mobiles Android et logiciels Windows (ERP, paie, RH, stock).",
};

export default async function PortfolioPage() {
  const projects = await getProjects();
  const groups = (Object.keys(PLATFORMS) as (keyof typeof PLATFORMS)[])
    .map((platform) => ({ platform, items: projects.filter((p) => p.platform === platform) }))
    .filter((g) => g.items.length > 0);

  return (
    <>
      <PageHeader eyebrow="Portfolio" title="Mes réalisations">
        Démonstration de savoir-faire : projets réalisés en entreprise et en freelance, avec les technologies, méthodes et
        architectures utilisées.
      </PageHeader>
      <div className="container-page py-12">
        {groups.length > 0 && (
          <nav aria-label="Plateformes" className="mb-10 flex flex-wrap gap-2">
            {groups.map((g) => (
              <a key={g.platform} href={`#${g.platform}`} className="btn-secondary">
                {PLATFORMS[g.platform].label} <span className="text-muted">({g.items.length})</span>
              </a>
            ))}
          </nav>
        )}
        {groups.length === 0 && <EmptyState>Les projets arrivent bientôt.</EmptyState>}
        <div className="grid gap-16">
          {groups.map((g) => (
            <section key={g.platform} id={g.platform} className="scroll-mt-24">
              <h2 className="text-2xl font-bold tracking-tight">{PLATFORMS[g.platform].label}</h2>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {g.items.map((p) => (
                  <ProjectCard key={p.id} project={p} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
