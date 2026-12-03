import Image from "next/image";
import Link from "next/link";
import { PLATFORMS, site } from "@/lib/site";
import { NewsletterForm } from "./forms/newsletter-form";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-surface">
      <div className="container-page grid gap-10 py-12 md:grid-cols-4">
        <div className="md:col-span-1">
          <p className="font-semibold">{site.name}</p>
          <p className="mt-2 text-sm text-muted">
            Consultant développeur front &amp; back-end. Applications web, mobiles et Windows, de l&apos;analyse au déploiement.
          </p>
          <ul className="mt-4 flex gap-3">
            {site.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="block opacity-80 transition hover:opacity-100">
                  <Image src={s.icon} alt="" width={28} height={28} unoptimized />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label="Services">
          <p className="text-sm font-semibold">Services</p>
          <ul className="mt-3 grid gap-2 text-sm text-muted">
            {Object.entries(PLATFORMS).map(([key, p]) => (
              <li key={key}>
                <Link className="hover:text-text" href={`/services/${key}`}>
                  {p.label}
                </Link>
              </li>
            ))}
            <li>
              <Link className="hover:text-text" href="/contact">
                Audit &amp; conseil
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <p className="text-sm font-semibold">Contact</p>
          <ul className="mt-3 grid gap-2 text-sm text-muted">
            <li>
              <a className="hover:text-text" href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </li>
            <li>
              <a className="hover:text-text" href={site.phoneHref}>
                {site.phone}
              </a>
            </li>
            <li>{site.location}</li>
          </ul>
        </div>

        <NewsletterForm />
      </div>
      <div className="border-t border-border">
        <div className="container-page flex flex-wrap items-center justify-between gap-2 py-4 text-xs text-muted">
          <p>© {site.name}. Tous droits réservés.</p>
          <Link href="/admin" className="hover:text-text">
            Administration
          </Link>
        </div>
      </div>
    </footer>
  );
}
