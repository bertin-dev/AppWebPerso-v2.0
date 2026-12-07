// Copie le contenu statique du CV (src/content/profile.ts, skills.ts) dans les tables Supabase
// créées par supabase/migrations/20261204000000_cv.sql. Ne fait rien si le profil existe déjà.
// Usage : npm run seed:cv   (lit .env.local : NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY)
import { createClient } from "@supabase/supabase-js";
import { certifications, clientCountries, education, experiences, missions, profile, type MissionDetail } from "../src/content/profile.ts";
import { collaboration, methods, skillGroups, tools, type Skill } from "../src/content/skills.ts";
import { techIcons } from "../src/content/tech-icons.ts";

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

function check<T>(res: { data: T; error: { message: string } | null }, what: string): T {
  if (res.error) throw new Error(`${what} : ${res.error.message}`);
  return res.data;
}

const existing = check(await db.from("profile").select("id").maybeSingle(), "Lecture du profil");
if (existing) {
  console.log("Le profil existe déjà : rien à faire (modifiez le contenu dans /admin/cv).");
  process.exit(0);
}

check(
  await db.from("profile").insert({
    full_name: profile.fullName,
    headline: profile.headline,
    years_experience: profile.yearsExperience,
    summary: profile.summary,
    languages: profile.languages,
    award_label: profile.award.label,
    award_year: profile.award.year,
    award_project: profile.award.project,
    client_countries: clientCountries,
  }),
  "Profil",
);

const missionRow = (m: MissionDetail) => ({
  name: m.name,
  role: m.role ?? null,
  period: m.period ?? null,
  location: m.location ?? null,
  text: m.text,
  stack: m.stack,
  platforms: m.platforms ?? [],
  achievements: m.achievements ?? [],
  url: m.url ?? null,
  outcome: m.outcome ?? null,
  badge: m.badge ?? null,
});

for (const [i, e] of experiences.entries()) {
  const row = check(
    await db
      .from("experiences")
      .insert({
        role: e.role,
        company: e.company,
        place: e.place,
        period: e.period,
        started_on: `${e.start}-01`,
        summary: e.summary ?? null,
        stack: e.stack ?? [],
        url: e.url ?? null,
        sort_order: i,
      })
      .select("id")
      .single(),
    `Expérience ${e.company}`,
  );
  if (e.missions?.length)
    check(
      await db.from("missions").insert(
        e.missions.map((m, j) => ({ ...missionRow(m), experience_id: row!.id, sort_order: j })),
      ),
      `Missions ${e.company}`,
    );
}

check(
  await db.from("missions").insert(
    missions.map((m, i) => ({ ...missionRow(m), sort_order: i })),
  ),
  "Missions freelance",
);

const skillRow = (s: Skill, i: number, group_id: number) => {
  const svg = s.si ? techIcons[s.si] : undefined;
  return { group_id, name: s.name, note: s.note ?? null, si: s.si ?? null, icon_svg: svg?.path ?? null, icon_hex: svg?.hex ?? null, icon_path: s.icon ?? null, sort_order: i };
};

const groups: { title: string; kind: "stack" | "tools" | "badges"; skills: Skill[] }[] = [
  ...skillGroups.map((g) => ({ title: g.title, kind: "stack" as const, skills: g.skills })),
  { title: "Outils", kind: "tools", skills: tools },
  { title: "Méthodes & conception", kind: "badges", skills: methods.map((name) => ({ name })) },
  { title: "Collaboration", kind: "badges", skills: collaboration.map((name) => ({ name })) },
];
for (const [i, g] of groups.entries()) {
  const row = check(await db.from("skill_groups").insert({ title: g.title, kind: g.kind, sort_order: i }).select("id").single(), `Groupe ${g.title}`);
  check(await db.from("skills").insert(g.skills.map((s, j) => skillRow(s, j, row!.id))), `Compétences ${g.title}`);
}

check(await db.from("education").insert(education.map((e, i) => ({ ...e, note: e.note ?? null, sort_order: i }))), "Formation");
check(await db.from("certifications").insert(certifications.map((c, i) => ({ ...c, sort_order: i }))), "Certifications");

console.log("Contenu du CV copié dans Supabase.");
