import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getQuoteCatalog, getServices } from "@/lib/data";
import { isPlatform, PLATFORMS, site, type Platform } from "@/lib/site";
import { QuoteForm } from "@/components/forms/quote-form";
import { IconCalendar, IconCheck, IconWhatsApp, PLATFORM_ICONS } from "@/components/icons";
import { PageHeader } from "@/components/ui";

export function generateStaticParams() {
  return Object.keys(PLATFORMS).map((platform) => ({ platform }));
}

export async function generateMetadata({ params }: PageProps<"/services/[platform]">): Promise<Metadata> {
  const { platform } = await params;
  if (!isPlatform(platform)) return {};
  return pageMetadata(`/services/${platform}`, {
    title: `Devis — ${PLATFORMS[platform].label}`,
    description: `Devis gratuit pour votre projet ${PLATFORMS[platform].label.toLowerCase()} : développeur fullstack freelance à Yaoundé, de l'analyse au déploiement.`,
  });
}

const PROMISES = ["Réponse rapide", "Devis gratuit et détaillé", "Sans engagement", "Échange avant chiffrage"];

export default async function ServicePage({ params }: PageProps<"/services/[platform]">) {
  const { platform } = await params;
  if (!isPlatform(platform)) notFound();
  const [catalog, services] = await Promise.all([getQuoteCatalog(platform), getServices()]);
  const service = services.find((s) => s.platform === platform);

  return (
    <>
      <PageHeader eyebrow="Demande de devis" title={service?.title ?? PLATFORMS[platform].label}>
        {service?.description?.replace(/[#*_`>]/g, "") ?? "Analyse, conception, implémentation et déploiement."}
      </PageHeader>

      <div className="container-page grid gap-10 py-14 lg:grid-cols-[280px_1fr]">
        <aside className="grid h-fit gap-5 lg:sticky lg:top-24">
          <nav aria-label="Plateforme" className="card p-2">
            <p className="px-3 pt-2 pb-1 font-mono text-[10px] tracking-widest text-muted uppercase">Plateforme</p>
            {(Object.keys(PLATFORMS) as Platform[]).map((p) => {
              const Icon = PLATFORM_ICONS[p];
              return (
                <Link
                  key={p}
                  href={`/services/${p}`}
                  aria-current={p === platform ? "page" : undefined}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted transition hover:bg-white/5 hover:text-white aria-[current=page]:bg-brand/15 aria-[current=page]:text-white"
                >
                  <Icon className="size-4 text-brand" />
                  {PLATFORMS[p].label}
                </Link>
              );
            })}
          </nav>
          <ul className="card grid gap-3 p-5 text-sm">
            {PROMISES.map((p) => (
              <li key={p} className="flex items-center gap-2.5">
                <IconCheck className="size-4 text-success" /> {p}
              </li>
            ))}
          </ul>
          <div className="card grid gap-2 p-5 text-sm">
            <p className="font-mono text-[10px] tracking-widest text-muted uppercase">Plutôt en direct ?</p>
            {site.bookingUrl && (
              <a href={site.bookingUrl} target="_blank" rel="noopener noreferrer" className="btn-primary w-full">
                <IconCalendar className="size-4" /> Prendre rendez-vous
              </a>
            )}
            <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="btn-secondary w-full">
              <IconWhatsApp className="size-4 text-[#25d366]" /> WhatsApp
            </a>
          </div>
        </aside>
        <div className="min-w-0">
          <QuoteForm key={platform} platform={platform} catalog={catalog} />
        </div>
      </div>
    </>
  );
}
