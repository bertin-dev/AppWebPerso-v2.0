import Image from "next/image";
import type { Skill } from "@/content/skills";
import { techIcons } from "@/content/tech-icons";
import { mediaUrl } from "@/lib/supabase/env";

/** Logo d'une technologie : SVG simple-icons, sinon image locale, sinon monogramme. */
export function TechLogo({ skill, className = "h-full w-full" }: { skill: Skill; className?: string }) {
  const svg = skill.svg ?? (skill.si ? techIcons[skill.si] : undefined);
  if (svg)
    return (
      <svg viewBox="0 0 24 24" role="img" aria-label={skill.name} className={className} fill={`#${svg.hex}`}>
        <path d={svg.path} />
      </svg>
    );
  if (skill.icon) {
    // /img/... : fichier du dossier public ; sinon : image téléversée dans le bucket media
    const src = skill.icon.startsWith("/") ? skill.icon : mediaUrl(skill.icon);
    if (src) return <Image src={src} alt="" width={40} height={40} className={`${className} object-contain`} />;
  }
  const initials = skill.name
    .replace(/[^\p{L}\p{N}# ]/gu, "")
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
  return (
    <span aria-hidden className={`${className} grid place-items-center rounded font-mono text-[13px] font-bold text-[#192730]`}>
      {initials}
    </span>
  );
}

/** Le logo peut-il être affiché (pour le bandeau défilant) ? */
export const hasLogo = (s: Skill) => Boolean(s.svg || (s.si && techIcons[s.si]) || s.icon);
