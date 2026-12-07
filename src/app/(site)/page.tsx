import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { JsonLd } from "@/components/json-ld";
import Image from "next/image";
import Link from "next/link";
import { getCv, type Profile } from "@/lib/cv";
import { hasLogo, TechLogo } from "@/components/tech-logo";
import { CountUp } from "@/components/count-up";
import { getAgenda, getMedia, getOngoingProjects, getPosts, getProjects, getTestimonials } from "@/lib/data";
import { TestimonialCard } from "@/components/testimonial-card";
import { PLATFORMS, site, type Platform } from "@/lib/site";
import { mediaUrl } from "@/lib/supabase/env";
import { IconArrowRight, IconCalendar, IconCompass, IconLayers, IconCode, IconQuote, IconRocket, PLATFORM_ICONS } from "@/components/icons";
import { Spotlight } from "@/components/motion/spotlight";
import { formatDate, PostCard, ProjectCard, SectionHeading } from "@/components/ui";

export const metadata: Metadata = { alternates: { canonical: "/" }, openGraph: { url: "/" } };

const SERVICES_INTRO: Record<Platform, string> = {
  web: "Plateformes SaaS, marketplaces et applications métier avec Laravel, React, .NET ou Next.js : rapides, sécurisées et bien référencées.",
  mobile: "Applications iOS et Android en Flutter ou React Native : paiement Mobile Money, NFC / QR, temps réel, notifications push.",
  windows: "Logiciels de gestion et ERP sur mesure en C# / .NET (paie, RH, stock, caisse) et intégrations Odoo.",
};

const PROCESS = [
  { icon: IconCompass, title: "Audit & analyse", text: "Comprendre votre métier, cadrer le besoin et rédiger un cahier des charges clair." },
  { icon: IconLayers, title: "Conception", text: "Architecture, modèle de données et maquettes validés avec vous avant d'écrire une ligne." },
  { icon: IconCode, title: "Implémentation", text: "Développement itératif, code testé et relu, démonstrations régulières de l'avancement." },
  { icon: IconRocket, title: "Déploiement & suivi", text: "Mise en production, formation des équipes, transfert de compétences et maintenance." },
];

const codeLines = (profile: Profile): [string, string][] => [
  ["nom", '"Bertin Mounok"'],
  ["rôle", `"${profile.headline}"`],
  ["expérience", `"${profile.yearsExperience}+ ans"`],
  ["stack", '[".NET", "Laravel", "React", "Flutter"]'],
  ["cloud", '["Azure", "AWS", "Supabase"]'],
  ["ia", '["Claude Code", "Gemini"]'],
  ["remote", String(profile.available)],
];

export default async function HomePage() {
  "use cache";
  cacheLife("days");
  const [cv, media, projects, posts, agenda, ongoing] = await Promise.all([
    getCv(),
    getMedia("home"),
    getProjects(),
    getPosts(),
    getAgenda(),
    getOngoingProjects(),
  ]);
  const testimonials = await getTestimonials();
  const avgRating = testimonials.length ? testimonials.reduce((n, t) => n + t.rating, 0) / testimonials.length : 0;
  const { profile, experiences, education, skillGroups, tools } = cv;
  const clientCountries = profile.clientCountries;
  const CODE = codeLines(profile);
  const hero = media.find((m) => m.placement === "hero");
  const highlights = media.filter((m) => m.placement === "top");
  const quotes = media.filter((m) => m.placement === "bottom");
  const values = media.filter((m) => m.placement === "footer");
  const years = profile.yearsExperience;
  // Projets livrés : portfolio + missions du CV, sans compter deux fois le même nom
  const delivered = new Set(
    [...projects.map((p) => p.title), ...cv.missions.map((m) => m.name), ...experiences.flatMap((e) => (e.missions ?? []).map((m) => m.name))].map(
      (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(),
    ),
  ).size;
  const seen = new Set<string>();
  const logos = [...skillGroups.flatMap((g) => g.skills), ...tools].filter((s) => {
    const key = s.si ?? s.icon ?? s.name;
    if (!hasLogo(s) || seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return (
    <>
      {/* ================================================================ Hero */}
      <section className="bg-grid relative overflow-hidden border-b border-navy/70">
        <div aria-hidden className="absolute -top-32 -left-32 size-[32rem] rounded-full bg-brand/15 blur-3xl" />
        <div aria-hidden className="absolute right-0 bottom-0 size-[28rem] rounded-full bg-navy/50 blur-3xl" />
        <div className="container-page relative grid grid-cols-1 items-center gap-14 py-16 md:py-24 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <div>
            {profile.available && (
            <p className="animate-in mr-2 inline-flex items-center gap-2 rounded-full border border-success/30 bg-success/10 px-3 py-1 text-xs text-success" style={{ "--i": 0 } as React.CSSProperties}>
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-[ping-soft_1.6s_ease-out_infinite] rounded-full bg-success" />
                <span className="relative inline-flex size-2 rounded-full bg-success" />
              </span>
              Disponible pour de nouveaux projets
            </p>
            )}
            {profile.award && (
              <p className="animate-in mt-3 inline-flex items-center gap-2 rounded-full border border-[#ff7900]/40 bg-[#ff7900]/10 px-3 py-1 text-xs text-[#ffb067]" style={{ "--i": 0 } as React.CSSProperties}>
                🏆 {profile.award.label} {profile.award.year}
              </p>
            )}
            <p className="eyebrow animate-in mt-6" style={{ "--i": 1 } as React.CSSProperties}>
              {profile.headline} · {years}+ ans d&apos;expérience
            </p>
            <h1 className="title-caps animate-in mt-4 text-4xl leading-[1.1] text-balance sm:text-6xl" style={{ "--i": 2 } as React.CSSProperties}>
              De l&apos;analyse au déploiement, je construis vos applications{" "}
              <span className="words" aria-label="web, mobiles et Windows">
                <span aria-hidden>
                  {["Web", "Mobiles", "Windows", "Web"].map((w, i) => (
                    <span key={i} className="text-gradient">
                      {w}
                    </span>
                  ))}
                </span>
              </span>
            </h1>
            <p className="animate-in mt-6 max-w-xl text-lg text-muted" style={{ "--i": 3 } as React.CSSProperties}>
              Basé à Yaoundé, je conçois des solutions web et mobiles robustes pour des clients au Cameroun, aux États-Unis, au
              Royaume-Uni, en France et au Sénégal : .NET, Laravel, React / React Native et Flutter, avec intégrations paiement, cloud
              et blockchain.
            </p>
            <div className="animate-in mt-9 flex flex-wrap items-center gap-3" style={{ "--i": 4 } as React.CSSProperties}>
              <Link href="/services" className="btn-primary px-6 py-3">
                Composer mon devis <IconArrowRight className="size-4" />
              </Link>
              <Link href="/portfolio" className="btn-secondary px-6 py-3">
                Voir mes réalisations
              </Link>
              <span className="hidden text-xs text-muted sm:inline">
                ou <kbd className="rounded border border-navy bg-surface-2 px-1.5 py-0.5 font-mono text-[10px]">Ctrl K</kbd> pour tout explorer
              </span>
            </div>
            <dl className="animate-in mt-12 grid max-w-lg grid-cols-3 divide-x divide-navy/80 rounded-xl border border-navy/80 bg-[var(--glass)] backdrop-blur" style={{ "--i": 5 } as React.CSSProperties}>
              {[
                [years, "+", "ans d'expérience"],
                [delivered, "+", "projets livrés"],
                [clientCountries.length, "", "pays clients"],
              ].map(([value, suffix, label]) => (
                <div key={label} className="px-4 py-4 text-center">
                  <dt className="sr-only">{label}</dt>
                  <dd className="text-3xl font-bold text-white">
                    <CountUp value={Number(value)} />
                    <span className="text-brand">{suffix}</span>
                  </dd>
                  <dd className="mt-1 text-[11px] tracking-wide text-muted uppercase">{label}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Fenêtre de code + portrait */}
          <div className="animate-in relative mx-auto w-full max-w-lg" style={{ "--i": 3 } as React.CSSProperties}>
            <div className="card overflow-hidden font-mono text-[13px] leading-relaxed shadow-[0_30px_80px_-30px_rgb(36_135_199/0.6)]">
              <div className="flex items-center gap-2 border-b border-navy/80 bg-black/30 px-4 py-3">
                <span className="size-3 rounded-full bg-[#ff5f57]" />
                <span className="size-3 rounded-full bg-[#febc2e]" />
                <span className="size-3 rounded-full bg-[#28c840]" />
                <span className="ml-3 text-xs text-muted">bertin.dev.ts</span>
              </div>
              <pre className="overflow-x-auto p-5 pr-28 sm:pr-36">
                <code>
                  <span className="text-[#c792ea]">const</span> <span className="text-brand-strong">developpeur</span> <span className="text-muted">=</span> {"{"}
                  {"\n"}
                  {CODE.map(([k, v]) => (
                    <span key={k}>
                      {"  "}
                      <span className="text-[#82aaff]">{k}</span>
                      <span className="text-muted">: </span>
                      <span className={v === "true" ? "text-[#f78c6c]" : "text-[#c3e88d]"}>{v}</span>
                      <span className="text-muted">,</span>
                      {"\n"}
                    </span>
                  ))}
                  {"};"}
                  {"\n\n"}
                  <span className="text-muted">{"// "}prêt à démarrer votre projet</span>
                  {"\n"}
                  <span className="text-[#c792ea]">await</span> <span className="text-brand-strong">developpeur</span>.<span className="text-[#82aaff]">livrer</span>(
                  <span className="text-[#c3e88d]">&quot;votre idée&quot;</span>);<span className="caret ml-1" aria-hidden />
                </code>
              </pre>
            </div>
            <div className="ring-glow animate-float absolute -right-3 -bottom-10 size-32 rounded-2xl sm:-right-8 sm:size-40">
              <div className="relative size-full overflow-hidden rounded-2xl border border-navy bg-surface-2">
                <Image src={mediaUrl(hero?.path) ?? "/img/bertin-mounok.png"} alt={hero?.title ?? site.name} fill priority sizes="160px" className="object-cover" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== Technologies */}
      {logos.length > 0 && (
        <section aria-label="Technologies maîtrisées" className="border-b border-navy/60 bg-black/20 py-6">
          <div className="marquee overflow-hidden" style={{ "--marquee-duration": "55s" } as React.CSSProperties}>
            <ul className="marquee-track gap-10">
              {[...logos, ...logos].map((s, i) => (
                <li key={`${s.name}-${i}`} aria-hidden={i >= logos.length} className="flex shrink-0 items-center gap-3 text-sm text-muted">
                  <span className="grid size-9 place-items-center rounded-lg bg-white/90 p-1.5">
                    <TechLogo skill={s} />
                  </span>
                  {s.name}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ============================================================ Services */}
      <section className="container-page py-24">
        <SectionHeading eyebrow="Services" title="Créateur de valeur pour les entreprises" action={{ href: "/services", label: "Tous les services" }}>
          Trois plateformes, une même exigence : un logiciel fiable, maintenable et pensé pour vos utilisateurs.
        </SectionHeading>
        <Spotlight className="reveal-stagger mt-12 grid gap-5 md:grid-cols-3">
          {(Object.keys(PLATFORMS) as Platform[]).map((key, i) => {
            const Icon = PLATFORM_ICONS[key];
            return (
              <Link key={key} href={`/services/${key}`} className="card card-hover spot group flex flex-col p-7" style={{ "--i": i } as React.CSSProperties}>
                <span className="grid size-12 place-items-center rounded-xl border border-brand/50 bg-brand/10 text-brand-strong transition group-hover:scale-110 group-hover:bg-brand/20">
                  <Icon className="size-6" />
                </span>
                <h3 className="mt-6 text-xl font-bold text-white [font-variant:small-caps]">{PLATFORMS[key].label}</h3>
                <p className="mt-2 flex-1 text-sm text-muted">{SERVICES_INTRO[key]}</p>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm text-brand transition-all group-hover:gap-3 group-hover:text-brand-strong">
                  Composer mon devis <IconArrowRight className="size-4" />
                </span>
              </Link>
            );
          })}
        </Spotlight>
      </section>

      {/* ============================================================ Démarche */}
      <section className="bg-pattern border-y border-navy/70 py-24">
        <div className="container-page">
          <SectionHeading eyebrow="Démarche" title="Une méthode éprouvée, en quatre temps">
            Chaque projet suit le même fil conducteur, pour livrer ce qui était prévu, quand c&apos;était prévu.
          </SectionHeading>
          <ol className="reveal-stagger relative mt-14 grid gap-8 md:grid-cols-4">
            <span aria-hidden className="rule-gradient absolute top-7 right-[12.5%] left-[12.5%] hidden !w-auto md:block" />
            {PROCESS.map((step, i) => (
              <li key={step.title} className="relative text-center" style={{ "--i": i } as React.CSSProperties}>
                <span className="relative mx-auto grid size-14 place-items-center rounded-full border border-brand/60 bg-surface-2 text-brand-strong shadow-[0_0_30px_-5px_rgb(36_135_199/0.7)]">
                  <step.icon className="size-6" />
                  <span className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-brand font-mono text-[10px] font-bold text-white">
                    0{i + 1}
                  </span>
                </span>
                <h3 className="mt-5 text-lg font-bold text-white [font-variant:small-caps]">{step.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ======================================================== Points forts */}
      {highlights.length > 0 && (
        <section className="container-page pt-24">
          <Spotlight className="reveal-stagger grid gap-5 md:grid-cols-3">
            {highlights.map((m, i) => {
              const [title, ...rest] = (m.description ?? "").split(/\.-|-(?=[A-Z])/);
              return (
                <figure key={m.id} className="card card-hover spot group overflow-hidden" style={{ "--i": i } as React.CSSProperties}>
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image src={mediaUrl(m.path)!} alt={m.title ?? ""} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
                  </div>
                  <figcaption className="p-5">
                    <p className="font-bold text-white [font-variant:small-caps]">{title || m.title}</p>
                    {rest.length > 0 && <p className="mt-1 text-sm text-muted">{rest.join(". ").replace(/^\.?\s*/, "")}</p>}
                  </figcaption>
                </figure>
              );
            })}
          </Spotlight>
        </section>
      )}

      {/* ========================================================= Réalisations */}
      {projects.length > 0 && (
        <section className="container-page py-24">
          <SectionHeading eyebrow="Portfolio" title="Réalisations récentes" action={{ href: "/portfolio", label: "Tout le portfolio" }}>
            Des applications en production, en entreprise comme en freelance.
          </SectionHeading>
          <Spotlight className="mt-12 grid auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {projects.slice(0, 6).map((p, i) => (
              <div key={p.id} className={`reveal ${i === 0 ? "sm:col-span-2 lg:row-span-2" : ""}`}>
                <ProjectCard project={p} featured={i === 0} />
              </div>
            ))}
          </Spotlight>
        </section>
      )}

      {/* ===================================================== En ce moment */}
      {(ongoing.length > 0 || agenda.length > 0) && (
        <section className="container-page grid grid-cols-1 gap-5 pb-24 md:grid-cols-2">
          {ongoing.length > 0 && (
            <div className="card reveal p-7">
              <p className="eyebrow">En ce moment</p>
              <ol className="mt-6 grid gap-6 border-l border-navy pl-6">
                {ongoing.map((o) => (
                  <li key={o.id} className="relative">
                    <span aria-hidden className="absolute top-1.5 -left-[29px] size-2.5 rounded-full bg-brand shadow-[0_0_12px_rgb(36_135_199)]" />
                    <p className="font-bold text-white [font-variant:small-caps]">{o.title}</p>
                    <p className="mt-1 text-sm text-muted">{o.description}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}
          {agenda.length > 0 && (
            <div className="card reveal p-7">
              <p className="eyebrow">Agenda</p>
              <ul className="mt-6 grid grid-cols-1 gap-3">
                {agenda.map((a) => (
                  <li key={a.id} className="flex min-w-0 items-center gap-4 rounded-lg border border-navy/70 bg-black/20 p-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand/15 text-brand-strong">
                      <IconCalendar className="size-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-white">{a.label}</span>
                      <span className="block text-xs text-muted">
                        {formatDate(a.starts_at, { dateStyle: "medium" })} → {formatDate(a.ends_at, { dateStyle: "medium" })}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* ============================================================ Citations */}
      {quotes.length > 0 && (
        <section aria-label="Citations" className="border-y border-navy/60 bg-black/20 py-10">
          <div className="marquee overflow-hidden" style={{ "--marquee-duration": `${Math.max(30, quotes.length * 12)}s` } as React.CSSProperties}>
            <ul className="marquee-track gap-5">
              {[...quotes, ...quotes].map((q, i) => (
                <li key={`${q.id}-${i}`} aria-hidden={i >= quotes.length} className="w-[22rem] shrink-0">
                  <blockquote className="card h-full p-6">
                    <IconQuote className="size-6 text-brand" />
                    <p className="mt-3 text-sm text-text/90 italic">{q.description}</p>
                    <footer className="mt-4 font-mono text-xs text-brand-strong capitalize">— {q.title}</footer>
                  </blockquote>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ============================================================== Valeurs */}
      {values.length > 0 && (
        <section className="container-page pt-24">
          <SectionHeading eyebrow="Valeurs" title="Ce qui guide mon travail" />
          <div className="reveal-stagger mt-12 grid gap-6 md:grid-cols-3">
            {values.map((v, i) => (
              <div key={v.id} className="group" style={{ "--i": i } as React.CSSProperties}>
                <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-navy">
                  <Image src={mediaUrl(v.path)!} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-white capitalize [font-variant:small-caps]">{v.title}</h3>
                <p className="mt-1 text-sm text-muted">{v.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ========================================================= Témoignages */}
      <section className="container-page pt-24" aria-label="Témoignages clients">
        <SectionHeading
          eyebrow="Témoignages"
          title="Ils m'ont fait confiance"
          action={{ href: "/temoignage", label: testimonials.length ? "Tous les avis" : "Laisser un avis" }}
        >
          {testimonials.length
            ? `${avgRating.toFixed(1).replace(".", ",")} / 5 sur ${testimonials.length} avis. Vous avez travaillé avec moi ? Laissez le vôtre.`
            : "Vous avez travaillé avec moi ? Votre avis aide d'autres entreprises à me faire confiance."}
        </SectionHeading>
        {testimonials.length > 0 && (
          <div className="reveal-stagger mt-10 grid gap-5 md:grid-cols-3">
            {testimonials.slice(0, 3).map((t, i) => (
              <TestimonialCard key={t.id} t={t} style={{ "--i": i } as React.CSSProperties} />
            ))}
          </div>
        )}
      </section>

      {/* ================================================================ Blog */}
      {posts.length > 0 && (
        <section className="container-page pt-24">
          <SectionHeading eyebrow="Blog" title="Derniers articles" action={{ href: "/blog", label: "Tous les articles" }} />
          <Spotlight className="reveal-stagger mt-12 grid gap-5 md:grid-cols-3">
            {posts.slice(0, 3).map((p, i) => (
              <div key={p.id} style={{ "--i": i } as React.CSSProperties}>
                <PostCard post={p} />
              </div>
            ))}
          </Spotlight>
        </section>
      )}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              "@id": `${site.url}/#website`,
              url: site.url,
              name: site.name,
              description: site.description,
              inLanguage: "fr-FR",
              publisher: { "@id": `${site.url}/#person` },
            },
            {
              "@type": "Person",
              "@id": `${site.url}/#person`,
              name: site.name,
              alternateName: [profile.fullName, "bertin.dev"],
              jobTitle: profile.headline,
              description: profile.summary,
              url: site.url,
              image: `${site.url}/img/bertin-mounok.png`,
              email: `mailto:${site.email}`,
              address: { "@type": "PostalAddress", addressLocality: "Yaoundé", addressCountry: "CM" },
              worksFor: experiences[0] ? { "@type": "Organization", name: experiences[0].company } : undefined,
              alumniOf: education.map((e) => ({ "@type": "EducationalOrganization", name: e.school })),
              award: profile.award ? `${profile.award.label} (${profile.award.year})` : undefined,
              knowsLanguage: ["fr", "en"],
              knowsAbout: [...skillGroups.flatMap((g) => g.skills.map((sk) => sk.name))],
              sameAs: site.socials.map((so) => so.href),
            },
            {
              "@type": "ProfessionalService",
              "@id": `${site.url}/#service`,
              name: `${site.name} — ${profile.headline}`,
              url: site.url,
              image: `${site.url}/img/bertin-mounok.png`,
              telephone: site.phone,
              email: site.email,
              founder: { "@id": `${site.url}/#person` },
              address: { "@type": "PostalAddress", addressLocality: "Yaoundé", addressCountry: "CM" },
              areaServed: clientCountries.map((c) => ({ "@type": "Country", name: c })),
              priceRange: "Sur devis",
              ...(testimonials.length > 0 && {
                aggregateRating: { "@type": "AggregateRating", ratingValue: avgRating.toFixed(1), reviewCount: testimonials.length, bestRating: 5 },
                review: testimonials.slice(0, 10).map((t) => ({
                  "@type": "Review",
                  author: { "@type": "Person", name: t.author },
                  reviewBody: t.content,
                  datePublished: t.created_at.slice(0, 10),
                  reviewRating: { "@type": "Rating", ratingValue: t.rating, bestRating: 5 },
                })),
              }),
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: "Développement sur mesure",
                itemListElement: (Object.keys(PLATFORMS) as Platform[]).map((k) => ({
                  "@type": "Offer",
                  itemOffered: { "@type": "Service", name: PLATFORMS[k].label, description: SERVICES_INTRO[k], url: `${site.url}/services/${k}` },
                })),
              },
            },
          ],
        }}
      />
    </>
  );
}
