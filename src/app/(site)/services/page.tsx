import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { getServices, getSolutions } from "@/lib/data";
import { PLATFORMS, site, type Platform } from "@/lib/site";
import { IconArrowRight, IconCheck, IconFile, IconMail, IconSparkles, PLATFORM_ICONS } from "@/components/icons";
import { Spotlight } from "@/components/motion/spotlight";
import { PageHeader, SectionHeading } from "@/components/ui";
import { JsonLd } from "@/components/json-ld";

export const metadata: Metadata = pageMetadata("/services", {
  title: "Services & devis",
  description:
    "Développeur freelance à Yaoundé : applications web (Laravel, React, .NET), mobiles iOS / Android (Flutter, React Native), ERP et intégrations Odoo. Devis gratuit.",
});

/** Questions fréquentes : affichées sur la page et exposées à Google (FAQPage). */
const FAQ = [
  {
    q: "Combien coûte le développement d'une application ?",
    a: "Le prix dépend des fonctionnalités, des plateformes visées et des intégrations (paiement, cloud, ERP). Composez votre demande en cochant les modules souhaités : vous recevez un devis détaillé, gratuit et sans engagement.",
  },
  {
    q: "Quels sont les délais de réalisation ?",
    a: "Un site vitrine prend en général 2 à 4 semaines, une application métier ou mobile de 2 à 6 mois. Le planning est fixé ensemble lors de l'analyse, avec des démonstrations régulières de l'avancement.",
  },
  {
    q: "Travaillez-vous à distance avec des clients à l'étranger ?",
    a: "Oui. Basé à Yaoundé (Cameroun), je travaille en remote avec des clients au Cameroun, aux États-Unis, au Royaume-Uni, en France et au Sénégal, avec des outils de suivi partagés (Jira, Trello, GitHub, Slack, Teams).",
  },
  {
    q: "Quelles technologies utilisez-vous ?",
    a: "C# / ASP.NET Core, Laravel, React et Next.js pour le web ; Flutter et React Native pour le mobile iOS et Android ; PostgreSQL, MySQL et SQL Server ; Azure, AWS et Supabase pour le cloud. Le choix dépend de votre contexte.",
  },
  {
    q: "Pouvez-vous intégrer le paiement Mobile Money ?",
    a: "Oui : Orange Money, MTN Mobile Money via des agrégateurs comme CinetPay, ainsi que le paiement par carte, NFC ou QR code, comme sur les projets E-ZPASS, GAS ou Tekebarberhouse.",
  },
  {
    q: "Assurez-vous la maintenance après la mise en ligne ?",
    a: "Oui : mise en production, formation de vos équipes, corrections, évolutions et suivi des performances. Un contrat de maintenance peut être proposé selon vos besoins.",
  },
];

const HOW = [
  { icon: IconSparkles, title: "Choisissez la plateforme", text: "Web, mobile ou Windows selon vos utilisateurs." },
  { icon: IconFile, title: "Cochez les fonctionnalités", text: "Un catalogue de modules pour préciser votre besoin en quelques clics." },
  { icon: IconMail, title: "Recevez votre devis", text: "Un chiffrage détaillé, gratuit et sans engagement, après échange." },
];

export default async function ServicesPage() {
  const [services, solutions] = await Promise.all([getServices(), getSolutions()]);
  const byPlatform = new Map(services.map((s) => [s.platform, s]));

  return (
    <>
      <PageHeader
        eyebrow="Services"
        title={
          <>
            Un projet ? <span className="text-gradient">Composez votre devis</span>
          </>
        }
      >
        Choisissez la plateforme, cochez les fonctionnalités qui vous intéressent et décrivez votre besoin : je vous réponds avec un devis
        détaillé et sans engagement.
      </PageHeader>

      <div className="container-page py-16">
        <Spotlight className="reveal-stagger grid gap-5 lg:grid-cols-3">
          {(Object.keys(PLATFORMS) as Platform[]).map((key, i) => {
            const s = byPlatform.get(key);
            const Icon = PLATFORM_ICONS[key];
            return (
              <Link key={key} href={`/services/${key}`} className="card card-hover spot group flex flex-col p-8" style={{ "--i": i } as React.CSSProperties}>
                <div className="flex items-start justify-between">
                  <span className="grid size-14 place-items-center rounded-2xl border border-brand/50 bg-brand/10 text-brand-strong transition duration-500 group-hover:rotate-6 group-hover:bg-brand/20">
                    <Icon className="size-7" />
                  </span>
                  <span className="font-mono text-xs text-muted">0{i + 1}</span>
                </div>
                <h2 className="mt-8 text-2xl font-bold text-white [font-variant:small-caps]">{s?.title ?? PLATFORMS[key].label}</h2>
                {s?.description && <p className="mt-3 line-clamp-5 flex-1 text-sm leading-relaxed text-muted">{s.description.replace(/[#*_`>]/g, "")}</p>}
                {s?.technology && (
                  <p className="mt-5 flex flex-wrap items-center gap-2 text-xs text-muted">
                    <span className="rounded-md border border-navy bg-black/25 px-2 py-1 font-mono text-brand-strong">{s.technology}</span>
                    {s.technology_version && <span className="chip">{s.technology_version}</span>}
                  </p>
                )}
                <span className="btn-primary mt-8 w-full">
                  Demander un devis <IconArrowRight className="size-4" />
                </span>
              </Link>
            );
          })}
        </Spotlight>

        <section className="mt-28">
          <SectionHeading eyebrow="Comment ça marche" title="Un devis en trois étapes" />
          <ol className="reveal-stagger mt-10 grid gap-5 md:grid-cols-3">
            {HOW.map((h, i) => (
              <li key={h.title} className="card flex gap-4 p-6" style={{ "--i": i } as React.CSSProperties}>
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand/15 text-brand-strong">
                  <h.icon className="size-5" />
                </span>
                <span>
                  <span className="font-mono text-[10px] tracking-widest text-brand uppercase">Étape {i + 1}</span>
                  <span className="mt-1 block font-bold text-white [font-variant:small-caps]">{h.title}</span>
                  <span className="mt-1 block text-sm text-muted">{h.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        {solutions.some((g) => g.solutions.length > 0) && (
          <section className="mt-28">
            <SectionHeading eyebrow="Solutions" title="Progiciels et solutions de gestion">
              Des briques éprouvées, adaptées à votre organisation.
            </SectionHeading>
            <Spotlight className="reveal-stagger mt-10 grid gap-5 md:grid-cols-2">
              {solutions
                .filter((g) => g.solutions.length > 0)
                .map(({ category, solutions: items }, i) => (
                  <section key={category.id} className="card spot p-7" style={{ "--i": i } as React.CSSProperties}>
                    <h3 className="title-caps text-xl">{category.name}</h3>
                    {category.description && <p className="mt-1 text-sm text-muted">{category.description}</p>}
                    <div className="rule-gradient mt-4" />
                    <ul className="mt-5 grid gap-3">
                      {items.map((s) => (
                        <li key={s.id} className="flex gap-3 text-sm">
                          <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand/20 text-brand-strong">
                            <IconCheck className="size-3.5" />
                          </span>
                          <span>
                            <span className="text-text">{s.title}</span>
                            {s.summary && <span className="block text-xs text-muted">{s.summary}</span>}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
            </Spotlight>
          </section>
        )}

        <section id="faq" className="mt-28 scroll-mt-24" aria-label="Questions fréquentes">
          <SectionHeading eyebrow="FAQ" title="Questions fréquentes" action={{ href: "/methode", label: "Ma méthode de travail" }} />
          <div className="mt-10 grid gap-3 lg:grid-cols-2">
            {FAQ.map((f) => (
              <details key={f.q} className="card group reveal p-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-white [font-variant:small-caps]">
                  <h3>{f.q}</h3>
                  <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full border border-navy text-brand transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Services de développement",
          itemListElement: (Object.keys(PLATFORMS) as Platform[]).map((k, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "Service",
              name: PLATFORMS[k].label,
              url: `${site.url}/services/${k}`,
              provider: { "@type": "Person", name: site.name, url: site.url },
              areaServed: "Worldwide",
            },
          })),
        }}
      />
    </>
  );
}
