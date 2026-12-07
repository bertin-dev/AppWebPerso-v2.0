import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { mediaUrl } from "@/lib/supabase/env";
import { PLATFORMS } from "@/lib/site";
import type { Project } from "@/lib/types";
import { IconArrowUpRight, PLATFORM_ICONS } from "./icons";

/** Découpe « PHP, Laravel; MySQL / JS » en liste de technologies. */
export function techList(...values: (string | null | undefined)[]) {
  return [...new Set(values.flatMap((v) => (v ?? "").split(/[,;/|+]|\s-\s|\bet\b/)).map((t) => t.trim()).filter((t) => t.length > 1 && t.length < 32))];
}

/** Nom partagé entre la vignette et la grande image (morphing de page). */
export const projectImageTransition = (id: number) => `project-${id}`;

export function ProjectCard({ project, featured = false }: { project: Project; featured?: boolean }) {
  const cover = mediaUrl(project.project_images?.[0]?.path);
  const Icon = PLATFORM_ICONS[project.platform];
  const stack = techList(project.languages, project.frameworks).slice(0, featured ? 5 : 3);
  return (
    <article className="card card-hover spot group relative flex h-full flex-col overflow-hidden">
      <div className={`relative overflow-hidden bg-surface-2 ${featured ? "aspect-[16/9]" : "aspect-[16/10]"}`}>
        {cover ? (
          <ViewTransition name={projectImageTransition(project.id)} share="morph" default="none">
            <Image
              src={cover}
              alt={project.project_images?.[0]?.alt ?? project.title}
              fill
              sizes={featured ? "(min-width: 1024px) 66vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
              className="object-cover object-top transition duration-700 ease-[var(--ease-out)] group-hover:scale-[1.06]"
            />
          </ViewTransition>
        ) : (
          <div className="bg-grid grid h-full place-items-center font-mono text-4xl text-brand/60" aria-hidden>
            {"</>"}
          </div>
        )}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#192730] via-transparent to-transparent opacity-80" />
        <span className="chip absolute top-3 left-3 backdrop-blur">
          <Icon className="size-3.5" /> {PLATFORMS[project.platform].short}
        </span>
        <span className="absolute top-3 right-3 grid size-9 translate-y-1 place-items-center rounded-full border border-brand/60 bg-[var(--glass-strong)] text-brand-strong opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <IconArrowUpRight className="size-4" />
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="font-mono text-[11px] tracking-wider text-muted uppercase">
          {[project.kind === "freelance" ? "Freelance" : "Entreprise", project.started_on?.slice(0, 4)].filter(Boolean).join(" · ")}
        </p>
        <h3 className={`font-bold text-white [font-variant:small-caps] ${featured ? "text-2xl" : "text-lg"}`}>
          <Link href={`/portfolio/${project.slug}`} className="after:absolute after:inset-0 after:z-10">
            {project.title}
          </Link>
        </h3>
        {project.company && <p className="text-sm text-muted">{[project.company, project.city].filter(Boolean).join(" · ")}</p>}
        {stack.length > 0 && (
          <ul className="mt-auto flex flex-wrap gap-1.5 pt-3">
            {stack.map((t) => (
              <li key={t} className="rounded border border-navy bg-black/20 px-1.5 py-0.5 font-mono text-[10px] text-brand-strong/90">
                {t}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
