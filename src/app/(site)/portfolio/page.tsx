import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getProjects } from "@/lib/data";
import { PortfolioExplorer } from "@/components/portfolio-explorer";
import { EmptyState, PageHeader, SectionHeading } from "@/components/ui";
import { getCv } from "@/lib/cv";
import { MissionCard } from "@/components/mission-card";
import { Spotlight } from "@/components/motion/spotlight";

export const metadata: Metadata = pageMetadata("/portfolio", {
  title: "Portfolio",
  description:
    "Réalisations en entreprise et en freelance : SaaS, marketplaces, applications mobiles Flutter / React Native, fintech, streaming, ERP .NET et intégrations Odoo.",
});

export default async function PortfolioPage() {
  const [projects, { experiences, missions }] = await Promise.all([getProjects(), getCv()]);
  const companies = new Set(projects.map((p) => p.company).filter(Boolean)).size;

  return (
    <>
      <PageHeader
        eyebrow="Portfolio"
        title={
          <>
            Mes <span className="text-gradient">réalisations</span>
          </>
        }
        aside={
          projects.length > 0 && (
            <dl className="grid grid-cols-2 gap-3 text-center">
              {[
                [projects.length + missions.length, "projets"],
                [companies + experiences.length, "structures"],
              ].map(([v, l]) => (
                <div key={l} className="card px-6 py-4">
                  <dt className="sr-only">{l}</dt>
                  <dd className="text-3xl font-bold text-white">{v}</dd>
                  <dd className="text-xs tracking-wide text-muted uppercase">{l}</dd>
                </div>
              ))}
            </dl>
          )
        }
      >
        Démonstration de savoir-faire : projets réalisés en entreprise et en freelance, avec les technologies, méthodes et architectures
        utilisées.
      </PageHeader>
      <section className="container-page pt-14" aria-label="Missions récentes">
        <SectionHeading eyebrow="Récemment" title="Missions freelance & remote">
          Projets menés pour des clients au Cameroun, au Royaume-Uni, en France et au Sénégal : rôle, réalisations et technologies.
        </SectionHeading>
        <Spotlight className="reveal-stagger mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {missions.map((m, i) => (
            <MissionCard key={m.name} m={m} className="card card-hover spot p-6" style={{ "--i": i } as React.CSSProperties} />
          ))}
        </Spotlight>
      </section>
      <div className="container-page py-14">
        <SectionHeading eyebrow="Archives" title="Toutes les réalisations" />
        <div className="mt-10" />
        {projects.length === 0 ? <EmptyState>Les projets arrivent bientôt.</EmptyState> : <PortfolioExplorer projects={projects} />}
      </div>
    </>
  );
}
