import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import { CopyButton } from "@/components/copy-button";
import { ContactForm } from "@/components/forms/contact-form";
import { IconArrowRight, IconCalendar, IconMail, IconMapPin, IconPhoneCall, IconWhatsApp } from "@/components/icons";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = pageMetadata("/contact", {
  title: "Contact",
  description: "Une question, un projet ? Écrivez-moi : je réponds rapidement. Pour un devis précis, détaillez au maximum votre projet.",
});

export default function ContactPage() {
  const channels = [
    { icon: IconMail, label: "E-mail", value: site.email, href: `mailto:${site.email}`, copy: site.email },
    { icon: IconPhoneCall, label: "Téléphone", value: site.phone, href: site.phoneHref, copy: site.phone },
    { icon: IconWhatsApp, label: "WhatsApp", value: "Discuter sur WhatsApp", href: site.whatsapp, external: true },
    { icon: IconMapPin, label: "Localisation", value: site.location },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title={
          <>
            Parlons de votre <span className="text-gradient">projet</span>
          </>
        }
      >
        Une question, une idée, une collaboration ? Écrivez-moi. Pour un chiffrage précis, passez plutôt par le{" "}
        <Link href="/services" className="text-brand underline underline-offset-4 hover:text-brand-strong">
          formulaire de devis
        </Link>
        .
      </PageHeader>

      <div className="container-page grid gap-8 py-16 lg:grid-cols-[1fr_400px]">
        <div className="card reveal p-6 sm:p-10">
          <h2 className="title-caps text-2xl">Envoyer un message</h2>
          <p className="mt-1 text-sm text-muted">Les champs marqués d&apos;un astérisque sont obligatoires.</p>
          <div className="mt-8">
            <ContactForm />
          </div>
        </div>

        <aside className="reveal-stagger grid h-fit gap-5">
          {site.bookingUrl && (
            <a href={site.bookingUrl} target="_blank" rel="noopener noreferrer" className="card card-hover group flex items-center gap-4 border-brand/50 p-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[image:var(--gradient-brand)] text-white">
                <IconCalendar className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-white [font-variant:small-caps]">Prendre rendez-vous</span>
                <span className="block text-xs text-muted">Un appel visio de 30 min pour parler de votre projet</span>
              </span>
              <IconArrowRight className="size-4 text-brand transition group-hover:translate-x-1" />
            </a>
          )}
          <ul className="card divide-y divide-navy/60">
            {channels.map((c, i) => (
              <li key={c.label} className="flex items-center gap-4 p-5" style={{ "--i": i } as React.CSSProperties}>
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand/15 text-brand-strong">
                  <c.icon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-mono text-[10px] tracking-widest text-muted uppercase">{c.label}</span>
                  {c.href ? (
                    <a
                      href={c.href}
                      {...("external" in c && { target: "_blank", rel: "noopener noreferrer" })}
                      className="block truncate text-white transition hover:text-brand-strong"
                    >
                      {c.value}
                    </a>
                  ) : (
                    <span className="block text-white">{c.value}</span>
                  )}
                </span>
                {c.copy && <CopyButton value={c.copy} label={`Copier ${c.label.toLowerCase()}`} />}
              </li>
            ))}
          </ul>

          <div className="card p-5">
            <p className="font-mono text-[10px] tracking-widest text-muted uppercase">Réseaux</p>
            <ul className="mt-4 grid grid-cols-2 gap-2">
              {site.socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-2.5 rounded-lg border border-navy/70 bg-black/20 px-3 py-2.5 text-sm transition hover:border-brand/60 hover:text-white"
                  >
                    <Image src={s.icon} alt="" width={20} height={20} unoptimized />
                    {s.label}
                    <IconArrowRight className="ml-auto size-3.5 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="card overflow-hidden">
            <iframe
              title="Carte : Yaoundé"
              src="https://www.openstreetmap.org/export/embed.html?bbox=11.45%2C3.80%2C11.58%2C3.93&layer=mapnik"
              className="aspect-[4/3] w-full border-0 [filter:invert(0.9)_hue-rotate(180deg)_saturate(0.6)_brightness(0.95)]"
              loading="lazy"
            />
          </div>
        </aside>
      </div>
    </>
  );
}
