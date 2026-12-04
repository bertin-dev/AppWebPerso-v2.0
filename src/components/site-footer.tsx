import Image from "next/image";
import Link from "next/link";
import { PLATFORMS, site } from "@/lib/site";
import { NewsletterForm } from "./forms/newsletter-form";
import { IconArrowRight, IconArrowUp, IconMail, IconMapPin, IconPhoneCall } from "./icons";

export function SiteFooter() {
  return (
    <footer className="relative mt-32">
      {/* Bandeau d'appel à l'action */}
      <section className="container-page reveal">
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
                Analyse, conception, développement et déploiement d&apos;applications web, mobiles et Windows. Réponse rapide, devis
                gratuit et sans engagement.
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

      <div className="mt-20 border-t border-navy/70 bg-black/25 backdrop-blur-sm">
        <div className="container-page grid gap-12 py-14 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.4fr]">
          <div>
            <Link href="/" className="flex items-center gap-3">
              <Image src="/img/bertin-mounok.png" alt="" width={40} height={45} className="h-11 w-auto rounded-lg bg-surface-2" />
              <span className="font-bold text-white [font-variant:small-caps]">{site.name}</span>
            </Link>
            <p className="mt-4 text-sm text-muted">
              Développeur fullstack, plus de 10 ans d&apos;expérience. Applications web, mobiles et .NET, de l&apos;analyse au déploiement cloud.
            </p>
            <ul className="mt-5 flex gap-2">
              {site.socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="grid size-10 place-items-center rounded-lg border border-navy bg-surface-2/60 transition hover:-translate-y-0.5 hover:border-brand"
                  >
                    <Image src={s.icon} alt="" width={20} height={20} unoptimized />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Services">
            <p className="title-caps text-lg">Services</p>
            <ul className="mt-4 grid gap-2.5 text-sm text-muted">
              {Object.entries(PLATFORMS).map(([key, p]) => (
                <li key={key}>
                  <Link className="transition hover:text-brand-strong" href={`/services/${key}`}>
                    {p.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link className="transition hover:text-brand-strong" href="/contact">
                  Audit &amp; conseil
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <p className="title-caps text-lg">Contact</p>
            <ul className="mt-4 grid gap-3 text-sm text-muted">
              <li>
                <a className="flex items-center gap-2 transition hover:text-brand-strong" href={`mailto:${site.email}`}>
                  <IconMail className="size-4 text-brand" /> {site.email}
                </a>
              </li>
              <li>
                <a className="flex items-center gap-2 transition hover:text-brand-strong" href={site.phoneHref}>
                  <IconPhoneCall className="size-4 text-brand" /> {site.phone}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <IconMapPin className="size-4 text-brand" /> {site.location}
              </li>
            </ul>
          </div>

          <div>
            <p className="title-caps text-lg">Newsletter</p>
            <div className="mt-4">
              <NewsletterForm />
            </div>
          </div>
        </div>

        <div className="border-t border-navy/60">
          <div className="container-page flex flex-wrap items-center justify-between gap-3 py-5 text-xs text-muted">
            <p>
              © {site.name} · <span className="font-mono">bertin.dev</span>
            </p>
            <p className="flex items-center gap-4">
              <span className="hidden sm:inline">Construit avec Next.js, Supabase &amp; Vercel</span>
              <Link href="/admin" className="transition hover:text-white">
                Administration
              </Link>
            </p>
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
