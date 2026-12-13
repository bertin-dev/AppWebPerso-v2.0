import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { allMissions, getCv } from "@/lib/cv";
import { site } from "@/lib/site";
import { experiencePath, missionPath } from "@/lib/slug";
import { IconArrowLeft, IconArrowRight, IconBriefcase } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { MissionCard } from "@/components/mission-card";
import { ShareButtons } from "@/components/share-buttons";

const PLACEHOLDER = "__aucune-mission__";

export async function generateStaticParams() {
  const list = allMissions(await getCv());
  // Cache Components exige au moins un paramètre
  return list.length ? list.map((m) => ({ slug: m.slug })) : [{ slug: PLACEHOLDER }];
}

async function find(slug: string) {
  const cv = await getCv();
  const list = allMissions(cv);
  const idx = list.findIndex((m) => m.slug === slug);
  return idx < 0 ? null : { entry: list[idx], prev: list[idx - 1] ?? null, next: list[idx + 1] ?? null };
}

export async function generateMetadata({ params }: PageProps<"/portfolio/missions/[slug]">): Promise<Metadata> {
  const found = await find((await params).slug);
  if (!found) return { title: "Mission introuvable" };
  const { mission: m, experience: e } = found.entry;
  const path = missionPath(m.name);
  return {
    title: `${m.name}${e ? ` — ${e.company}` : " — Mission freelance"}`,
    description: (m.outcome ? `${m.text} ${m.outcome}` : m.text).replace(/\s+/g, " ").slice(0, 155),
    keywords: m.stack,
    alternates: { canonical: path },
    openGraph: { type: "article", locale: "fr_FR", siteName: site.name, url: path, title: m.name, description: m.text },
  };
}

export default async function MissionPage({ params }: PageProps<"/portfolio/missions/[slug]">) {
  const found = await find((await params).slug);
  if (!found) notFound();
  const { entry, prev, next } = found;
  const { mission: m, experience: e } = entry;
  const url = `${site.url}${missionPath(m.name)}`;

  return (
    <article className="container-page max-w-4xl py-12 sm:py-16">
      <Link href={e ? experiencePath(e.company) : "/portfolio#missions"} className="flex w-fit items-center gap-2 text-sm text-muted transition hover:text-white">
        <IconArrowLeft className="size-4" /> {e ? e.company : "Missions freelance & remote"}
      </Link>
      <p className="eyebrow mt-8">
        <IconBriefcase className="size-3.5" /> {e ? `Réalisé chez ${e.company}` : "Mission freelance / remote"}
      </p>
      <h1 className="title-caps mt-4 text-4xl text-balance sm:text-5xl">{m.name}</h1>

      <MissionCard m={m} standalone className="card mt-10 p-6 sm:p-8" />

      <ShareButtons url={url} title={m.name} text={m.text} label="Partager cette réalisation" className="mt-8" />

      <nav className="mt-12 grid gap-4 border-t border-navy/70 pt-8 sm:grid-cols-2" aria-label="Autres réalisations">
        {prev ? (
          <Link href={missionPath(prev.mission.name)} className="card card-hover p-4">
            <span className="flex items-center gap-1 text-xs text-muted">
              <IconArrowLeft className="size-3.5" /> Précédente
            </span>
            <span className="mt-1 block font-medium text-white">{prev.mission.name}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={missionPath(next.mission.name)} className="card card-hover p-4 text-right">
            <span className="flex items-center justify-end gap-1 text-xs text-muted">
              Suivante <IconArrowRight className="size-3.5" />
            </span>
            <span className="mt-1 block font-medium text-white">{next.mission.name}</span>
          </Link>
        )}
      </nav>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: m.name,
          description: m.text,
          url,
          keywords: m.stack.join(", "),
          creator: { "@type": "Person", name: site.name, url: site.url },
          ...(e ? { sourceOrganization: { "@type": "Organization", name: e.company } } : {}),
        }}
      />
    </article>
  );
}
