import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Image from "next/image";
import galleries from "@/content/about-galleries.json";
import { getMedia, getProjects } from "@/lib/data";
import { site } from "@/lib/site";
import { mediaUrl } from "@/lib/supabase/env";
import { Markdown } from "@/components/ui";

export const metadata: Metadata = {
  title: "À propos",
  description: "Geek de l'informatique depuis l'âge de 17 ans : mon parcours, de la programmation en C aux applications Android de paiement.",
};

export default async function AboutPage() {
  const story = readFileSync(path.join(process.cwd(), "src/content/about.md"), "utf8");
  const [media, projects] = await Promise.all([
    getMedia("about"),
    getProjects(),
  ]);
  const cover = media.find((m) => m.placement === "hero");
  const portrait = media.find((m) => m.placement === "top");
  const companies = [...new Set(projects.filter((p) => p.kind === "entreprise" && p.company).map((p) => `${p.company}|${p.position ?? ""}`))].map(
    (s) => s.split("|"),
  );

  return (
    <>
      <header className="relative border-b border-border bg-surface">
        <div className="relative h-40 overflow-hidden bg-brand sm:h-56">
          {cover && <Image src={mediaUrl(cover.path)!} alt="" fill priority sizes="100vw" className="object-cover opacity-60" />}
        </div>
        <div className="container-page -mt-16 pb-10 sm:-mt-20">
          <div className="relative size-32 overflow-hidden rounded-2xl border-4 border-surface bg-surface-2 shadow-lg sm:size-40">
            <Image src={mediaUrl(portrait?.path) ?? "/img/bertin-mounok.png"} alt={site.name} fill sizes="160px" className="object-cover" />
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{site.name}</h1>
          <p className="text-lg text-muted">Développeur d&apos;applications · {site.location}</p>
          <p className="mt-2 inline-flex items-center gap-2 text-sm text-success">
            <span className="size-2 rounded-full bg-success" aria-hidden /> À l&apos;écoute d&apos;opportunités
          </p>
        </div>
      </header>

      <div className="container-page grid gap-12 py-12 lg:grid-cols-[1fr_300px]">
        <section aria-labelledby="story" className="max-w-3xl">
          <p className="eyebrow">Je parle de moi</p>
          <h2 id="story" className="mt-2 text-2xl font-bold tracking-tight">
            Les grandes lignes qui ont fait de moi un geek
          </h2>
          <div className="mt-6">
            <Markdown>{story}</Markdown>
          </div>
        </section>

        {companies.length > 0 && (
          <aside className="card h-fit p-6">
            <h2 className="font-semibold">Expériences en entreprise</h2>
            <ul className="mt-4 grid gap-3 text-sm">
              {companies.map(([company, position]) => (
                <li key={company + position}>
                  <p className="font-medium">{company}</p>
                  {position && <p className="text-muted">{position}</p>}
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>

      <section className="container-page grid gap-12 pb-12">
        {galleries.map((g) => (
          <div key={g.slug}>
            <h2 className="text-2xl font-bold tracking-tight">{g.label}</h2>
            <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {g.images.map((src) => (
                <li key={src} className="relative aspect-[4/3] overflow-hidden rounded-lg bg-surface-2">
                  <Image src={src} alt={`${g.label} — photo`} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw" className="object-cover" />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </>
  );
}
