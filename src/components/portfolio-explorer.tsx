"use client";

import { startTransition, useState, ViewTransition } from "react";
import { PLATFORMS, type Platform } from "@/lib/site";
import type { Project } from "@/lib/types";
import { PLATFORM_ICONS } from "./icons";
import { Spotlight } from "./motion/spotlight";
import { ProjectCard } from "./project-card";

type Kind = "all" | "entreprise" | "freelance";

/** Grille du portfolio filtrable ; les cartes se réorganisent en douceur (View Transitions). */
export function PortfolioExplorer({ projects }: { projects: Project[] }) {
  const [platform, setPlatform] = useState<Platform | "all">("all");
  const [kind, setKind] = useState<Kind>("all");
  const shown = projects.filter((p) => (platform === "all" || p.platform === platform) && (kind === "all" || p.kind === kind));
  const count = (pf: Platform | "all") => projects.filter((p) => (pf === "all" || p.platform === pf) && (kind === "all" || p.kind === kind)).length;

  const pill = (active: boolean) =>
    `inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${
      active ? "border-brand bg-brand/20 text-white shadow-[0_0_20px_-6px_rgb(36_135_199)]" : "border-navy bg-[var(--glass)] text-muted hover:border-brand/60 hover:text-white"
    }`;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Filtrer par plateforme" className="flex flex-wrap gap-2">
          {(["all", ...Object.keys(PLATFORMS)] as (Platform | "all")[]).map((pf) => {
            const Icon = pf === "all" ? null : PLATFORM_ICONS[pf];
            return (
              <button key={pf} type="button" aria-pressed={platform === pf} onClick={() => startTransition(() => setPlatform(pf))} className={pill(platform === pf)}>
                {Icon && <Icon className="size-4" />}
                {pf === "all" ? "Tous" : PLATFORMS[pf].short}
                <span className="font-mono text-xs opacity-70">{count(pf)}</span>
              </button>
            );
          })}
        </div>
        <div role="group" aria-label="Filtrer par cadre" className="flex rounded-full border border-navy bg-black/20 p-1">
          {(
            [
              ["all", "Tout"],
              ["entreprise", "Entreprise"],
              ["freelance", "Freelance"],
            ] as [Kind, string][]
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              aria-pressed={kind === k}
              onClick={() => startTransition(() => setKind(k))}
              className="rounded-full px-4 py-1.5 text-sm text-muted transition aria-pressed:bg-surface-2 aria-pressed:text-white"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 font-mono text-xs text-muted" aria-live="polite">
        {shown.length} projet{shown.length > 1 ? "s" : ""}
      </p>

      {shown.length === 0 ? (
        <p className="card mt-4 p-10 text-center text-muted">Aucun projet pour ce filtre.</p>
      ) : (
        <Spotlight className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => (
            <ViewTransition key={p.id}>
              <div>
                <ProjectCard project={p} />
              </div>
            </ViewTransition>
          ))}
        </Spotlight>
      )}
    </>
  );
}
