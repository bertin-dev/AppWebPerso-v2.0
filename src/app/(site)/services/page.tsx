import type { Metadata } from "next";
import Link from "next/link";
import { getServices, getSolutions } from "@/lib/data";
import { PLATFORMS } from "@/lib/site";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = {
  title: "Services & devis",
  description: "Applications web, mobiles et Windows, progiciels de gestion (ERP, CRM) : composez votre demande de devis gratuite.",
};

export default async function ServicesPage() {
  const [services, solutions] = await Promise.all([getServices(), getSolutions()]);
  const byPlatform = new Map(services.map((s) => [s.platform, s]));

  return (
    <>
      <PageHeader eyebrow="Services" title="Un projet ? Composez votre devis">
        Choisissez la plateforme, cochez les fonctionnalités qui vous intéressent et décrivez votre besoin : je vous
        réponds avec un devis détaillé et sans engagement.
      </PageHeader>

      <div className="container-page py-12">
        <div className="grid gap-6 md:grid-cols-3">
          {(Object.keys(PLATFORMS) as (keyof typeof PLATFORMS)[]).map((key) => {
            const s = byPlatform.get(key);
            return (
              <Link key={key} href={`/services/${key}`} className="card group flex flex-col p-6 transition hover:border-brand">
                <h2 className="text-xl font-semibold group-hover:text-brand">{s?.title ?? PLATFORMS[key].label}</h2>
                {s?.description && <p className="mt-2 text-sm text-muted">{s.description}</p>}
                {s?.technology && (
                  <p className="mt-4 text-xs text-muted">
                    {s.technology}
                    {s.technology_version && <span className="chip ml-2">{s.technology_version}</span>}
                  </p>
                )}
                <span className="btn-primary mt-6 w-fit">Demander un devis</span>
              </Link>
            );
          })}
        </div>

        {solutions.length > 0 && (
          <section className="mt-20">
            <p className="eyebrow">Solutions</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">Progiciels et solutions de gestion</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {solutions
                .filter((g) => g.solutions.length > 0)
                .map(({ category, solutions: items }) => (
                  <section key={category.id} className="card p-6">
                    <h3 className="text-lg font-semibold">{category.name}</h3>
                    {category.description && <p className="text-sm text-muted">{category.description}</p>}
                    <ul className="mt-4 grid gap-3">
                      {items.map((s) => (
                        <li key={s.id} className="flex gap-2 text-sm">
                          <span className="text-brand" aria-hidden>
                            ✓
                          </span>
                          <span>
                            {s.title}
                            {s.summary && <span className="block text-xs text-muted">{s.summary}</span>}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
