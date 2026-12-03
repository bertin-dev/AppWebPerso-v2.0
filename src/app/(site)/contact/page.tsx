import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import { ContactForm } from "@/components/forms/contact-form";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = {
  title: "Contact",
  description: "Une question, un projet ? Écrivez-moi : je réponds rapidement. Pour un devis précis, détaillez au maximum votre projet.",
};

export default function ContactPage() {
  return (
    <>
      <PageHeader eyebrow="Contact" title="Parlons de votre projet">
        Afin d&apos;obtenir un devis précis, merci de détailler au maximum le fonctionnement de votre projet — ou passez par
        le <Link href="/services" className="text-brand underline">formulaire de devis</Link>.
      </PageHeader>
      <div className="container-page grid gap-10 py-12 lg:grid-cols-[1fr_340px]">
        <div className="card p-6 sm:p-8">
          <ContactForm />
        </div>
        <aside className="grid h-fit gap-4">
          <div className="card p-6">
            <h2 className="font-semibold">Coordonnées</h2>
            <ul className="mt-4 grid gap-3 text-sm">
              <li>
                <span className="block text-xs text-muted">E-mail</span>
                <a href={`mailto:${site.email}`} className="hover:text-brand">
                  {site.email}
                </a>
              </li>
              <li>
                <span className="block text-xs text-muted">Téléphone / WhatsApp</span>
                <a href={site.phoneHref} className="hover:text-brand">
                  {site.phone}
                </a>
              </li>
              <li>
                <span className="block text-xs text-muted">Localisation</span>
                {site.location}
              </li>
            </ul>
          </div>
          <div className="card p-6">
            <h2 className="font-semibold">Réseaux</h2>
            <ul className="mt-4 grid gap-2">
              {site.socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-sm hover:text-brand">
                    <Image src={s.icon} alt="" width={24} height={24} unoptimized />
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="card overflow-hidden">
            <iframe
              title="Carte : Yaoundé"
              src="https://www.openstreetmap.org/export/embed.html?bbox=11.45%2C3.80%2C11.58%2C3.93&layer=mapnik"
              className="aspect-[4/3] w-full border-0"
              loading="lazy"
            />
          </div>
        </aside>
      </div>
    </>
  );
}
