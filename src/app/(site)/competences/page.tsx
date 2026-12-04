import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { collaboration, methods, skillGroups, tools, type Skill } from "@/content/skills";
import { certifications } from "@/content/profile";
import { TechLogo } from "@/components/tech-logo";
import { IconCode, IconCompass, IconLayers, IconRocket } from "@/components/icons";
import { Spotlight } from "@/components/motion/spotlight";
import { PageHeader, SectionHeading } from "@/components/ui";

export const metadata: Metadata = pageMetadata("/competences", {
  title: "Compétences",
  description:
    "Stack d'un développeur fullstack : C#/.NET, Laravel, React, React Native, Flutter, Node.js, PostgreSQL, Azure, AWS, IA (Claude Code, Gemini) et outils DevOps.",
});

const PILLARS = [
  { icon: IconCompass, label: "Analyser" },
  { icon: IconLayers, label: "Concevoir" },
  { icon: IconCode, label: "Développer" },
  { icon: IconRocket, label: "Déployer" },
];

function SkillTile({ skill, i }: { skill: Skill; i: number }) {
  return (
    <li className="spot group flex items-center gap-3 rounded-xl border border-navy/70 bg-black/25 p-3 transition duration-300 hover:-translate-y-0.5 hover:border-brand/60" style={{ "--i": i } as React.CSSProperties}>
      <span className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-white/95 p-1.5 transition duration-500 group-hover:scale-110 group-hover:rotate-3">
        <TechLogo skill={skill} />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-medium text-white">{skill.name}</span>
        {skill.note && <span className="block truncate text-xs text-muted">{skill.note}</span>}
      </span>
    </li>
  );
}

export default function CompetencesPage() {
  const total = skillGroups.reduce((n, g) => n + g.skills.length, 0) + tools.length;
  return (
    <>
      <PageHeader
        eyebrow="Compétences"
        title={
          <>
            Ce que je sais <span className="text-gradient">faire</span>
          </>
        }
        aside={
          <ul className="grid grid-cols-2 gap-2">
            {PILLARS.map((p) => (
              <li key={p.label} className="card flex items-center gap-2 px-4 py-3 text-sm text-white">
                <p.icon className="size-4 text-brand" /> {p.label}
              </li>
            ))}
          </ul>
        }
      >
        Plus de dix ans à analyser, concevoir, développer et déployer des solutions web et mobiles, du backend au cloud, avec
        l&apos;IA comme accélérateur au quotidien.{" "}
        <span className="font-mono text-sm text-brand-strong">{total} technologies &amp; outils.</span>
      </PageHeader>

      <div className="container-page py-16">
        <SectionHeading eyebrow="Stack" title="Langages & technologies" />
        <Spotlight className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {skillGroups.map((g) => (
            <section key={g.title} className="card bg-pattern reveal overflow-hidden p-6">
              <div className="flex items-baseline justify-between">
                <h3 className="title-caps text-xl">{g.title}</h3>
                <span className="font-mono text-xs text-muted">{String(g.skills.length).padStart(2, "0")}</span>
              </div>
              <div className="rule-gradient mt-3" />
              <ul className="reveal-stagger mt-5 grid grid-cols-2 gap-2">
                {g.skills.map((s, i) => (
                  <SkillTile key={s.name} skill={s} i={i} />
                ))}
              </ul>
            </section>
          ))}
        </Spotlight>

        <div className="mt-24">
          <SectionHeading eyebrow="Outillage" title="Les outils que j'utilise" />
          <Spotlight as="ul" className="reveal-stagger mt-10 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {tools.map((s, i) => (
              <SkillTile key={s.name} skill={s} i={i} />
            ))}
          </Spotlight>
        </div>

        <div className="mt-24 grid gap-5 md:grid-cols-2">
          {[
            { title: "Méthodes & conception", items: methods },
            { title: "Collaboration", items: collaboration },
          ].map((b) => (
            <section key={b.title} className="card reveal p-6">
              <h3 className="title-caps text-xl">{b.title}</h3>
              <div className="rule-gradient mt-3" />
              <ul className="mt-5 flex flex-wrap gap-2">
                {b.items.map((m) => (
                  <li key={m} className="rounded-full border border-navy bg-black/25 px-3 py-1 text-sm text-text/90">
                    {m}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="mt-24">
          <SectionHeading eyebrow="Certifications" title="Formations certifiantes" />
          <ul className="reveal-stagger mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {certifications.map((c, i) => (
              <li key={c.title} className="card card-hover p-5" style={{ "--i": i } as React.CSSProperties}>
                <p className="font-mono text-[11px] tracking-wider text-brand-strong uppercase">
                  {c.issuer} · {c.year}
                </p>
                <p className="mt-2 font-bold text-white [font-variant:small-caps]">{c.title}</p>
                <p className="mt-1.5 text-sm text-muted">{c.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
