import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import * as staticCv from "@/content/profile";
import * as staticSkills from "@/content/skills";
import type { Experience, Mission } from "@/content/profile";
import type { Skill, SkillGroup } from "@/content/skills";
import { TAGS } from "./data";
import { publicClient } from "./supabase/public";

export type Profile = {
  fullName: string;
  headline: string;
  yearsExperience: number;
  summary: string;
  languages: { name: string; level: string }[];
  award: { label: string; year: string; project: string } | null;
  available: boolean;
  clientCountries: string[];
};

export type Cv = {
  profile: Profile;
  experiences: Experience[];
  missions: Mission[];
  skillGroups: SkillGroup[];
  tools: Skill[];
  badgeGroups: { title: string; items: string[] }[];
  education: { years: string; title: string; school: string; note?: string }[];
  certifications: { title: string; issuer: string; year: string; text: string; url?: string }[];
  /** `true` quand le contenu vient de Supabase (sinon : fichiers de src/content). */
  fromDb: boolean;
};

/** Contenu de secours tant que la migration CV n'est pas appliquée. */
const STATIC_CV: Cv = {
  profile: { ...staticCv.profile, available: true, clientCountries: staticCv.clientCountries },
  experiences: staticCv.experiences,
  missions: staticCv.missions,
  skillGroups: staticSkills.skillGroups,
  tools: staticSkills.tools,
  badgeGroups: [
    { title: "Méthodes & conception", items: staticSkills.methods },
    { title: "Collaboration", items: staticSkills.collaboration },
  ],
  education: staticCv.education,
  certifications: staticCv.certifications,
  fromDb: false,
};

type Row = Record<string, unknown>;
const s = (v: unknown) => (typeof v === "string" ? v : "");
const opt = (v: unknown) => (typeof v === "string" && v !== "" ? v : undefined);
const arr = (v: unknown) => (Array.isArray(v) ? (v as string[]) : []);

function toSkill(r: Row): Skill {
  return {
    name: s(r.name),
    note: opt(r.note),
    si: opt(r.si),
    icon: opt(r.icon_path),
    svg: r.icon_svg ? { path: s(r.icon_svg), hex: s(r.icon_hex) || "192730" } : undefined,
  };
}

/** Tout le contenu du CV, depuis Supabase (repli : fichiers statiques). */
export async function getCv(): Promise<Cv> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.cv);

  const db = publicClient();
  if (!db) return STATIC_CV;
  const [profile, experiences, missions, groups, skills, education, certifications] = await Promise.all([
    db.from("profile").select("*").maybeSingle(),
    db.from("experiences").select("*").order("sort_order").order("started_on", { ascending: false }),
    db.from("missions").select("*").order("sort_order"),
    db.from("skill_groups").select("*").order("sort_order"),
    db.from("skills").select("*").order("sort_order"),
    db.from("education").select("*").order("sort_order"),
    db.from("certifications").select("*").order("sort_order"),
  ]);
  const failed = [profile, experiences, missions, groups, skills, education, certifications].find((r) => r.error);
  if (failed?.error) {
    // Table absente (migration non appliquée) ou erreur réseau : on garde le contenu statique
    console.error("[cv]", failed.error.message);
    return STATIC_CV;
  }
  const p = profile.data as Row | null;
  if (!p) return STATIC_CV;

  const missionRows = (missions.data ?? []) as Row[];
  const toMission = (m: Row) => ({
    name: s(m.name),
    role: opt(m.role),
    text: s(m.text),
    stack: arr(m.stack),
    platforms: arr(m.platforms),
    achievements: arr(m.achievements),
    url: opt(m.url),
    outcome: opt(m.outcome),
    period: s(m.period),
    location: s(m.location),
    badge: opt(m.badge),
  });
  const skillRows = (skills.data ?? []) as Row[];
  const groupRows = (groups.data ?? []) as Row[];
  const skillsOf = (g: Row) => skillRows.filter((k) => k.group_id === g.id).map(toSkill);

  return {
    profile: {
      fullName: s(p.full_name),
      headline: s(p.headline),
      yearsExperience: Number(p.years_experience) || 0,
      summary: s(p.summary),
      languages: Array.isArray(p.languages) ? (p.languages as Profile["languages"]) : [],
      award: p.award_label ? { label: s(p.award_label), year: s(p.award_year), project: s(p.award_project) } : null,
      available: p.available !== false,
      clientCountries: arr(p.client_countries),
    },
    experiences: ((experiences.data ?? []) as Row[]).map((e) => ({
      role: s(e.role),
      company: s(e.company),
      place: s(e.place),
      period: s(e.period),
      start: s(e.started_on).slice(0, 7),
      summary: opt(e.summary),
      stack: arr(e.stack).length ? arr(e.stack) : undefined,
      url: opt(e.url),
      missions: missionRows.filter((m) => m.experience_id === e.id).map(toMission),
    })),
    missions: missionRows.filter((m) => m.experience_id == null).map(toMission),
    skillGroups: groupRows.filter((g) => g.kind === "stack").map((g) => ({ title: s(g.title), skills: skillsOf(g) })),
    tools: groupRows.filter((g) => g.kind === "tools").flatMap(skillsOf),
    badgeGroups: groupRows.filter((g) => g.kind === "badges").map((g) => ({ title: s(g.title), items: skillsOf(g).map((k) => k.name) })),
    education: ((education.data ?? []) as Row[]).map((e) => ({ years: s(e.years), title: s(e.title), school: s(e.school), note: opt(e.note) })),
    certifications: ((certifications.data ?? []) as Row[]).map((c) => ({
      title: s(c.title),
      issuer: s(c.issuer),
      year: s(c.year),
      text: s(c.text),
      url: opt(c.url),
    })),
    fromDb: true,
  };
}
