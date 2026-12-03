import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getQuoteCatalog, getServices } from "@/lib/data";
import { isPlatform, PLATFORMS } from "@/lib/site";
import { QuoteForm } from "@/components/forms/quote-form";
import { PageHeader } from "@/components/ui";

export function generateStaticParams() {
  return Object.keys(PLATFORMS).map((platform) => ({ platform }));
}

export async function generateMetadata({ params }: PageProps<"/services/[platform]">): Promise<Metadata> {
  const { platform } = await params;
  if (!isPlatform(platform)) return {};
  return {
    title: `Devis — ${PLATFORMS[platform].label}`,
    description: `Composez votre demande de devis pour un projet ${PLATFORMS[platform].label.toLowerCase()} : analyse, conception, implémentation et déploiement.`,
  };
}

export default async function ServicePage({ params }: PageProps<"/services/[platform]">) {
  const { platform } = await params;
  if (!isPlatform(platform)) notFound();
  const [catalog, services] = await Promise.all([getQuoteCatalog(platform), getServices()]);
  const service = services.find((s) => s.platform === platform);

  return (
    <>
      <PageHeader eyebrow="Demande de devis" title={service?.title ?? PLATFORMS[platform].label}>
        {service?.description ?? "Analyse, conception, implémentation et déploiement."}
      </PageHeader>
      <div className="container-page py-12">
        <nav aria-label="Autres services" className="mb-8 flex flex-wrap gap-2">
          {(Object.keys(PLATFORMS) as (keyof typeof PLATFORMS)[]).map((p) => (
            <Link
              key={p}
              href={`/services/${p}`}
              aria-current={p === platform ? "page" : undefined}
              className="btn-secondary aria-[current=page]:border-brand aria-[current=page]:text-brand"
            >
              {PLATFORMS[p].short}
            </Link>
          ))}
        </nav>
        <div className="max-w-4xl">
          <QuoteForm key={platform} platform={platform} catalog={catalog} />
        </div>
      </div>
    </>
  );
}
