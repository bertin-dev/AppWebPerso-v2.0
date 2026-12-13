import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import galleries from "@/content/about-galleries.json";
import { getCv } from "@/lib/cv";
import { getMedia } from "@/lib/data";
import { site } from "@/lib/site";
import { mediaUrl } from "@/lib/supabase/env";
import { IconArrowRight, IconBriefcase, IconFile, IconMapPin } from "@/components/icons";
import { Lightbox } from "@/components/lightbox";
import { MissionCard } from "@/components/mission-card";
import { Markdown, SectionHeading } from "@/components/ui";
import { ShareButtons } from "@/components/share-buttons";
import { BusinessCardPromo } from "@/components/business-card-promo";
import { experiencePath } from "@/lib/slug";

export const metadata: Metadata = pageMetadata("/a-propos", {
  title: "À propos",
  description:
    "Bertin Mounok, développeur fullstack à Yaoundé : plus de 10 ans d'expérience en .NET, Laravel, React Native et Flutter. Parcours, expériences et formation.",
  type: "profile",
});

export default async function AboutPage() {
  const story = readFileSync(path.join(process.cwd(), "src/content/about.md"), "utf8");
  const [media, { profile, experiences, education }] = await Promise.all([getMedia("about"), getCv()]);
  const cover = media.find((m) => m.placement === "hero");
  const portrait = media.find((m) => m.placement === "top");

  return (
    <>
      <header className="relative border-b border-navy/70">
        <div className="relative h-48 overflow-hidden sm:h-72">
          {cover ? (
            <Image src={mediaUrl(cover.path)!} alt="" fill priority sizes="100vw" className="object-cover opacity-50" />
          ) : (
            <div className="bg-grid h-full" />
          )}
          <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-transparent via-[#2f2f2f]/40 to-[#2f2f2f]" />
        </div>
        <div className="container-page relative -mt-20 flex flex-wrap items-end gap-6 pb-12 sm:-mt-24">
          <div className="ring-glow animate-in rounded-3xl">
            <div className="relative size-36 overflow-hidden rounded-3xl border-4 border-[#2f2f2f] bg-surface-2 sm:size-44">
              <Image src={mediaUrl(portrait?.path) ?? "/img/bertin-mounok.png"} alt={site.name} fill sizes="176px" className="object-cover" />
            </div>
          </div>
          <div className="animate-in pb-2" style={{ "--i": 1 } as React.CSSProperties}>
            <p className="eyebrow">À propos</p>
            <h1 className="title-caps mt-2 text-4xl sm:text-5xl">{site.name}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
              <span>{profile.headline} · {profile.yearsExperience}+ ans d&apos;expérience</span>
              <span className="inline-flex items-center gap-1.5">
                <IconMapPin className="size-4 text-brand" /> {site.location}
              </span>
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {profile.available && (
                <p className="inline-flex items-center gap-2 rounded-full border border-success/30 bg-success/10 px-3 py-1 text-xs text-success">
                  <span className="size-2 rounded-full bg-success" aria-hidden /> À l&apos;écoute d&apos;opportunités
                </p>
              )}
              <a href="/cv.pdf" target="_blank" className="btn-primary">
                <IconFile className="size-4" /> Télécharger mon CV (PDF)
              </a>
              <Link href="/carte" className="btn-secondary">
                Ma carte de visite
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="container-page grid gap-14 py-16 lg:grid-cols-[1fr_360px]">
        <section aria-labelledby="story" className="reveal max-w-3xl">
          <p className="eyebrow">Je parle de moi</p>
          <h2 id="story" className="title-caps mt-3 text-3xl text-balance">
            Les grandes lignes qui ont fait de moi un geek
          </h2>
          <div className="mt-8 text-text/85 first-letter:float-left first-letter:mr-3 first-letter:font-bold first-letter:text-6xl first-letter:leading-none first-letter:text-brand-strong">
            <p className="mb-5 text-lg">{profile.summary}</p>
            <Markdown>{story}</Markdown>
          </div>
          <p className="mt-8 flex flex-wrap gap-2">
            {profile.languages.map((l) => (
              <span key={l.name} className="chip">
                {l.name} · {l.level}
              </span>
            ))}
            {profile.award && (
              <span className="chip border-[#ff7900]/40 text-[#ffb067]">
                🏆 {profile.award.label} {profile.award.year}
              </span>
            )}
          </p>
        </section>

        {experiences.length > 0 && (
          <aside className="h-fit lg:sticky lg:top-24">
            <div className="card p-6">
              <h2 className="title-caps flex items-center gap-2 text-xl">
                <IconBriefcase className="size-5 text-brand" /> Parcours
              </h2>
              <div className="rule-gradient mt-3" />
              <ol className="mt-6 grid gap-6 border-l border-navy pl-6">
                {experiences.map((t) => (
                  <li key={t.company} className="relative">
                    <span aria-hidden className="absolute top-1 -left-[30px] size-3 rounded-full border-2 border-brand bg-[#2f2f2f] shadow-[0_0_10px_rgb(36_135_199)]" />
                    <p className="font-mono text-xs text-brand-strong">{t.period}</p>
                    <p className="font-bold text-white">{t.company}</p>
                    <p className="text-sm text-muted">{t.role}</p>
                    <p className="mt-0.5 text-xs text-muted">{t.place}</p>
                  </li>
                ))}
              </ol>
              <Link href="/portfolio" className="btn-secondary mt-8 w-full">
                Voir les projets <IconArrowRight className="size-4" />
              </Link>
            </div>
          </aside>
        )}
      </div>

      {/* ------------------------------------------------------ Expériences */}
      <section className="container-page pb-24">
        <SectionHeading eyebrow="Expériences" title="Ce que j'ai construit, et pour qui" />
        <ol className="mt-12 grid gap-6">
          {experiences.map((e) => (
            <li key={e.company} className="card reveal grid gap-6 p-6 md:grid-cols-[220px_1fr] md:p-8">
              <div>
                <p className="font-mono text-xs text-brand-strong">{e.period}</p>
                <h3 className="title-caps mt-2 text-xl">
                  <Link href={experiencePath(e.company)} className="transition hover:text-brand-strong">
                    {e.company}
                  </Link>
                </h3>
                <p className="text-sm text-muted">{e.role}</p>
                <p className="mt-1 text-xs text-muted">{e.place}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Link href={experiencePath(e.company)} className="inline-flex items-center gap-1 text-xs text-brand transition hover:text-brand-strong">
                    Tous les travaux <IconArrowRight className="size-3" />
                  </Link>
                  <ShareButtons variant="menu" url={`${site.url}${experiencePath(e.company)}`} title={`${e.role} chez ${e.company}`} text={e.summary} />
                </div>
              </div>
              <div className="min-w-0">
                {e.summary && <p className="text-text/85">{e.summary}</p>}
                {e.stack && <StackList items={e.stack} />}
                {e.missions && e.missions.length > 0 && (
                  <ul className={`grid gap-4 ${e.missions.length > 1 ? "sm:grid-cols-2" : ""} ${e.summary ? "mt-4" : ""}`}>
                    {e.missions.map((m) => (
                      <li key={m.name} className="flex">
                        <MissionCard m={m} compact className="w-full rounded-xl border border-navy/70 bg-black/20 p-4" />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-20">
          <SectionHeading eyebrow="Formation" title="Diplômes" />
          <ol className="reveal-stagger mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {education.map((d, i) => (
              <li key={d.title} className="card p-5" style={{ "--i": i } as React.CSSProperties}>
                <p className="font-mono text-xs text-brand-strong">{d.years}</p>
                <p className="mt-2 font-bold text-white [font-variant:small-caps]">{d.title}</p>
                <p className="mt-1 text-sm text-muted">{d.school}</p>
                {d.note && <p className="mt-1 text-xs text-muted">{d.note}</p>}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <BusinessCardPromo className="pb-24" />

      <section className="container-page grid gap-20 pb-8">
        <SectionHeading eyebrow="En images" title="Entreprise, communauté, école, loisirs" />
        {galleries.map((g) => (
          <div key={g.slug} className="reveal -mt-8">
            <div className="flex items-baseline justify-between">
              <h3 className="title-caps text-2xl">{g.label}</h3>
              <span className="font-mono text-xs text-muted">{g.images.length} photos</span>
            </div>
            <div className="mt-6">
              <Lightbox images={g.images.map((src, i) => ({ src, alt: `${g.label} — photo ${i + 1}` }))} />
            </div>
          </div>
        ))}
      </section>
    </>
  );
}

function StackList({ items }: { items: string[] }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Technologies">
      {items.map((t) => (
        <li key={t} className="rounded-md border border-navy bg-black/25 px-2 py-0.5 font-mono text-[11px] text-brand-strong">
          {t}
        </li>
      ))}
    </ul>
  );
}
