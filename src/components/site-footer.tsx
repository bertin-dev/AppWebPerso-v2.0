import { cacheLife } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { getCv } from "@/lib/cv";
import { PLATFORMS, site } from "@/lib/site";
import { NewsletterForm } from "./forms/newsletter-form";
import { IconArrowRight, IconArrowUp, IconMail, IconMapPin, IconPhoneCall } from "./icons";

/** Année courante, mise en cache (Cache Components interdit `new Date()` hors cache). */
async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

const linkCls = "transition hover:text-brand-strong";

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="title-caps flex items-center gap-2 text-lg">
        <span aria-hidden className="h-4 w-1 rounded-full bg-[image:var(--gradient-brand)]" />
        {title}
      </p>
      <div className="mt-4 text-sm text-muted">{children}</div>
    </div>
  );
}

export async function SiteFooter() {
  const [year, { profile }] = await Promise.all([currentYear(), getCv()]);

  return (
    <footer className="relative mt-32">
      {/* Bandeau d'appel à l'action */}
      <section className="container-page">
        <div className="card bg-grid relative overflow-hidden px-6 py-12 sm:px-12 sm:py-16">
          <div aria-hidden className="absolute -top-24 -right-24 size-72 rounded-full bg-brand/25 blur-3xl" />
          <div aria-hidden className="absolute -bottom-32 left-10 size-72 rounded-full bg-navy/60 blur-3xl" />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="eyebrow">Un projet ?</p>
              <h2 className="title-caps mt-3 text-3xl text-balance sm:text-5xl">
                Parlons-en, <span className="text-gradient">de l&apos;idée à la mise en production.</span>
              </h2>
              <p className="mt-4 max-w-2xl text-muted">
                Applications web, mobiles iOS / Android et logiciels .NET : réponse rapide, devis gratuit et sans engagement.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/services" className="btn-primary px-6 py-3">
                Composer mon devis <IconArrowRight className="size-4" />
              </Link>
              <Link href="/contact" className="btn-secondary px-6 py-3">
                M&apos;écrire
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-20 border-t border-navy/70 bg-black/30 backdrop-blur-sm">
        <div aria-hidden className="rule-gradient opacity-60" />
        <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_1fr_1fr_1.5fr]">
          {/* Marque */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="flex w-fit items-center gap-3">
              <Image src="/img/bertin-mounok.png" alt="" width={40} height={45} className="h-11 w-auto rounded-lg bg-surface-2" />
              <span>
                <span className="block font-bold text-white [font-variant:small-caps]">{site.name}</span>
                <span className="block font-mono text-xs text-brand">bertin.dev</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm text-muted">
              {profile.headline} · {profile.yearsExperience}+ ans d&apos;expérience. Applications web, mobiles et .NET, de l&apos;analyse au
              déploiement cloud, pour des clients en Afrique, en Europe et aux États-Unis.
            </p>
            <ul className="mt-4 flex flex-wrap gap-2 text-xs">
              {profile.available && (
                <li className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2.5 py-1 text-success">
                  <span aria-hidden className="size-1.5 rounded-full bg-success" /> Disponible en freelance / remote
                </li>
              )}
              {profile.award && (
                <li className="rounded-full border border-[#ff7900]/40 bg-[#ff7900]/10 px-2.5 py-1 text-[#ffb067]">
                  🏆 {profile.award.label.replace(/^Lauréat du /, "")} {profile.award.year}
                </li>
              )}
            </ul>
            <ul className="mt-5 flex gap-2" aria-label="Réseaux sociaux">
              {site.socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="me noopener noreferrer"
                    aria-label={s.label}
                    title={s.label}
                    className="grid size-10 place-items-center rounded-lg border border-navy bg-surface-2/60 transition hover:-translate-y-0.5 hover:border-brand"
                  >
                    <Image src={s.icon} alt="" width={20} height={20} unoptimized />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation */}
          <Column title="Explorer">
            <nav aria-label="Plan du site">
              <ul className="grid gap-2.5">
                {site.nav.map((n) => (
                  <li key={n.href}>
                    <Link className={linkCls} href={n.href}>
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </Column>

          {/* Services */}
          <Column title="Services">
            <ul className="grid gap-2.5">
              {Object.entries(PLATFORMS).map(([key, p]) => (
                <li key={key}>
                  <Link className={linkCls} href={`/services/${key}`}>
                    {p.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link className={linkCls} href="/methode">
                  Ma méthode de travail
                </Link>
              </li>
              <li>
                <Link className={linkCls} href="/temoignage">
                  Témoignages clients
                </Link>
              </li>
              <li>
                <Link className={linkCls} href="/services#faq">
                  Questions fréquentes
                </Link>
              </li>
              <li>
                <Link className={linkCls} href="/contact">
                  Audit &amp; conseil
                </Link>
              </li>
            </ul>
          </Column>

          {/* Contact */}
          <Column title="Contact">
            <ul className="grid gap-3">
              <li>
                <a className={`flex items-center gap-2 break-all ${linkCls}`} href={`mailto:${site.email}`}>
                  <IconMail className="size-4 shrink-0 text-brand" /> {site.email}
                </a>
              </li>
              <li>
                <a className={`flex items-center gap-2 ${linkCls}`} href={site.phoneHref}>
                  <IconPhoneCall className="size-4 shrink-0 text-brand" /> {site.phone}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <IconMapPin className="size-4 shrink-0 text-brand" /> {site.location}
              </li>
              <li className="text-xs">Fuseau horaire : GMT+1 (WAT)</li>
            </ul>
          </Column>

          {/* Newsletter */}
          <Column title="Newsletter">
            <NewsletterForm />
            <p className="mt-3 text-xs">
              Pas de spam, désinscription à tout moment.{" "}
              <a href="/blog/rss.xml" className="whitespace-nowrap text-[#f8a05c] transition hover:text-[#f26522]">
                Flux RSS
              </a>
            </p>
          </Column>
        </div>

        <div className="border-t border-navy/60">
          <div className="container-page flex flex-col gap-3 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>
              © 2014 – {year} {site.name} · Tous droits réservés.
            </p>
            <ul className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <li>
                <Link href="/admin/login" rel="nofollow" className="transition hover:text-white">
                  Administration
                </Link>
              </li>
              <li>
                <Link href="/mentions-legales" className="transition hover:text-white">
                  Mentions légales &amp; confidentialité
                </Link>
              </li>
              <li>
                <a href="/cv.pdf" target="_blank" className="transition hover:text-white">
                  CV (PDF)
                </a>
              </li>
              <li>
                <Link href="/carte" className="transition hover:text-white">
                  Carte de visite
                </Link>
              </li>
              <li>
                <a href="/sitemap.xml" className="transition hover:text-white">
                  Plan du site
                </a>
              </li>
              <li className="text-[#666]">Next.js · Supabase · Vercel</li>
            </ul>
          </div>
        </div>
      </div>

      <a
        href="#top"
        aria-label="Retour en haut de page"
        className="to-top fixed right-5 bottom-5 z-40 grid size-11 place-items-center rounded-full border border-brand/60 bg-[var(--glass-strong)] text-brand-strong shadow-lg backdrop-blur transition hover:-translate-y-1 hover:text-white"
      >
        <IconArrowUp className="size-5" />
      </a>
    </footer>
  );
}
