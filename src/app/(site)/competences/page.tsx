import type { Metadata } from "next";
import Image from "next/image";
import { skillGroups, tools, type Skill } from "@/content/skills";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = {
  title: "Compétences",
  description: "Analyser, concevoir, développer et déployer : langages, frameworks, bases de données et outils que je maîtrise.",
};

function SkillTile({ skill }: { skill: Skill }) {
  return (
    <li className="card flex items-center gap-3 p-3">
      <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-white p-1">
        {skill.icon ? (
          <Image src={skill.icon} alt="" width={40} height={40} className="h-full w-full object-contain" />
        ) : (
          <span className="font-mono text-xs text-brand">{skill.name.slice(0, 2)}</span>
        )}
      </span>
      <span>
        <span className="block text-sm font-medium">{skill.name}</span>
        {skill.note && <span className="block text-xs text-muted">{skill.note}</span>}
      </span>
    </li>
  );
}

export default function CompetencesPage() {
  return (
    <>
      <PageHeader eyebrow="Compétences" title="Ce que je sais faire">
        Analyser, concevoir, développer et déployer sur différentes plateformes, avec plusieurs langages de programmation.
      </PageHeader>
      <div className="container-page grid gap-12 py-12">
        <section>
          <h2 className="text-2xl font-bold tracking-tight">Langages &amp; technologies</h2>
          <div className="mt-6 grid gap-8 md:grid-cols-2">
            {skillGroups.map((g) => (
              <div key={g.title}>
                <h3 className="mb-3 text-sm font-semibold tracking-wide text-muted uppercase">{g.title}</h3>
                <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {g.skills.map((s) => (
                    <SkillTile key={s.name} skill={s} />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
        <section>
          <h2 className="text-2xl font-bold tracking-tight">Les outils que j&apos;utilise</h2>
          <ul className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {tools.map((s) => (
              <SkillTile key={s.name} skill={s} />
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
