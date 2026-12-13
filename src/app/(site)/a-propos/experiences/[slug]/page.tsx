import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { experienceBySlug, getCv } from "@/lib/cv";
import { site } from "@/lib/site";
import { experiencePath, toSlug } from "@/lib/slug";
import { IconArrowLeft, IconArrowUpRight, IconMapPin } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { MissionCard } from "@/components/mission-card";
import { ShareButtons } from "@/components/share-buttons";

const PLACEHOLDER = "__aucune-experience__";

export async function generateStaticParams() {
  const { experiences } = await getCv();
  return experiences.length ? experiences.map((e) => ({ slug: toSlug(e.company) })) : [{ slug: PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/a-propos/experiences/[slug]">): Promise<Metadata> {
  const e = experienceBySlug(await getCv(), (await params).slug);
  if (!e) return { title: "Expérience introuvable" };
  const path = experiencePath(e.company);
  const works = (e.missions ?? []).map((m) => m.name);
  const description = (e.summary || `${e.role} chez ${e.company}${works.length ? ` : ${works.join(", ")}` : ""}.`).replace(/\s+/g, " ").slice(0, 155);
  return {
    title: `${e.role} chez ${e.company}`,
    description,
    keywords: e.stack,
    alternates: { canonical: path },
    openGraph: { type: "profile", locale: "fr_FR", siteName: site.name, url: path, title: `${e.company} — ${e.role}`, description },
  };
}

export default async function ExperiencePage({ params }: PageProps<"/a-propos/experiences/[slug]">) {
  const cv = await getCv();
  const e = experienceBySlug(cv, (await params).slug);
  if (!e) notFound();
  const missions = e.missions ?? [];
  const url = `${site.url}${experiencePath(e.company)}`;
  const idx = cv.experiences.indexOf(e);
  const others = cv.experiences.filter((_, i) => i !== idx);

  return (
    <article className="container-page py-12 sm:py-16">
      <Link href="/a-propos" className="flex w-fit items-center gap-2 text-sm text-muted transition hover:text-white">
        <IconArrowLeft className="size-4" /> À propos
      </Link>
      <header className="mt-8 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <p className="font-mono text-xs text-brand-strong">{e.period}</p>
          <h1 className="title-caps mt-3 text-4xl text-balance sm:text-5xl">{e.company}</h1>
          <p className="mt-3 text-lg text-muted">{e.role}</p>
          {e.place && (
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted">
              <IconMapPin className="size-4 text-brand" /> {e.place}
            </p>
          )}
          {e.url && (
            <a href={e.url} target="_blank" rel="noopener noreferrer" className="mt-3 flex w-fit items-center gap-1 text-sm text-brand hover:text-brand-strong">
              {new URL(e.url).hostname.replace(/^www\./, "")} <IconArrowUpRight className="size-3.5" />
            </a>
          )}
        </div>
        <ShareButtons url={url} title={`${e.role} chez ${e.company}`} text={e.summary} />
      </header>

      {e.summary && <p className="mt-8 max-w-3xl text-lg text-text/85">{e.summary}</p>}
      {e.stack && e.stack.length > 0 && (
        <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Technologies">
          {e.stack.map((t) => (
            <li key={t} className="rounded-md border border-navy bg-black/25 px-2 py-0.5 font-mono text-xs text-brand-strong">
              {t}
            </li>
          ))}
        </ul>
      )}

      {missions.length > 0 && (
        <section className="mt-12" aria-label="Réalisations">
          <h2 className="title-caps text-2xl">
            Travaux réalisés <span className="text-muted">({missions.length})</span>
          </h2>
          <ul className="mt-6 grid gap-5 md:grid-cols-2">
            {missions.map((m) => (
              <li key={m.name} className="flex">
                <MissionCard m={m} className="card w-full p-6" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {others.length > 0 && (
        <nav className="mt-16 border-t border-navy/70 pt-8" aria-label="Autres expériences">
          <h2 className="text-sm text-muted">Autres expériences</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {others.map((o) => (
              <li key={o.company}>
                <Link href={experiencePath(o.company)} className="inline-block rounded-full border border-navy px-3 py-1.5 text-sm transition hover:border-brand hover:text-white">
                  {o.company}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "OrganizationRole",
          roleName: e.role,
          startDate: e.start,
          member: { "@type": "Person", name: site.name, url: site.url },
          memberOf: { "@type": "Organization", name: e.company, ...(e.url ? { url: e.url } : {}) },
          url,
        }}
      />
    </article>
  );
}
