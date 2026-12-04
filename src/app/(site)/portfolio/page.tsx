import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getProjects } from "@/lib/data";
import { PortfolioExplorer } from "@/components/portfolio-explorer";
import { EmptyState, PageHeader, SectionHeading } from "@/components/ui";
import { experiences, missions } from "@/content/profile";
import { IconMapPin } from "@/components/icons";
import { Spotlight } from "@/components/motion/spotlight";

export const metadata: Metadata = pageMetadata("/portfolio", {
  title: "Portfolio",
  description:
    "Réalisations en entreprise et en freelance : SaaS, marketplaces, applications mobiles Flutter / React Native, fintech, streaming, ERP .NET et intégrations Odoo.",
});

export default async function PortfolioPage() {
  const projects = await getProjects();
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
          Une sélection de projets menés ces dernières années pour des clients au Cameroun, au Royaume-Uni, en France et au Sénégal.
        </SectionHeading>
        <Spotlight className="reveal-stagger mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {missions.map((m, i) => (
            <article key={m.name} className="card card-hover spot flex flex-col p-6" style={{ "--i": i } as React.CSSProperties}>
              <div className="flex items-start justify-between gap-3">
                <h3 className="title-caps text-xl">
                  {m.name}
                </h3>
                <span className="shrink-0 font-mono text-[11px] text-muted">{m.period}</span>
              </div>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted">
                <IconMapPin className="size-3.5 text-brand" /> {m.location} · {m.platforms.join(" / ")}
              </p>
              {m.badge && <p className="mt-3 w-fit rounded-full border border-[#ff7900]/40 bg-[#ff7900]/10 px-2.5 py-0.5 text-xs text-[#ffb067]">🏆 {m.badge}</p>}
              <p className="mt-3 flex-1 text-sm text-text/80">{m.text}</p>
              <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
                {m.stack.map((t) => (
                  <li key={t} className="rounded-md border border-navy bg-black/25 px-2 py-0.5 font-mono text-[11px] text-brand-strong">
                    {t}
                  </li>
                ))}
              </ul>
            </article>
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
