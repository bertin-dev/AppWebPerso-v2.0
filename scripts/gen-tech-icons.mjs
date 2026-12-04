// Génère src/content/tech-icons.ts avec uniquement les logos simple-icons utilisés
// dans src/content/skills.ts (évite d'embarquer toute la bibliothèque dans le site).
// Usage : npm run icons
import { readFileSync, writeFileSync } from "node:fs";
import * as si from "simple-icons";

const src = readFileSync(new URL("../src/content/skills.ts", import.meta.url), "utf8");
const slugs = [...new Set([...src.matchAll(/si:\s*"([^"]+)"/g)].map((m) => m[1]))].sort();
const bySlug = Object.fromEntries(Object.values(si).filter((i) => i?.slug).map((i) => [i.slug, i]));

const out = {};
for (const slug of slugs) {
  const icon = bySlug[slug];
  if (!icon) {
    console.warn(`⚠ simple-icons : « ${slug} » introuvable`);
    continue;
  }
  out[slug] = { title: icon.title, hex: icon.hex, path: icon.path };
}

writeFileSync(
  new URL("../src/content/tech-icons.ts", import.meta.url),
  `// Fichier généré par scripts/gen-tech-icons.mjs — ne pas modifier à la main.
// Logos : simple-icons (CC0), https://simpleicons.org
export type TechIcon = { title: string; hex: string; path: string };

export const techIcons: Record<string, TechIcon> = ${JSON.stringify(out, null, 2)};
`,
);
console.log(`${Object.keys(out).length} logos générés.`);
