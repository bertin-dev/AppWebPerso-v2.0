#!/usr/bin/env node
// Extrait le contenu écrit en dur dans les pages PHP legacy vers src/content/*.json.
// Usage : node scripts/extract-static-pages.mjs
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { text } from "./lib/clean.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PAGES = join(ROOT, "legacy", "Pages");
const OUT = join(ROOT, "src", "content");
mkdirSync(OUT, { recursive: true });

const attr = (tag, name) => tag.match(new RegExp(`${name}\\s*=\\s*"([^"]*)"`, "i"))?.[1];
const stripComments = (html) => html.replace(/<!--[\s\S]*?-->/g, "");

// ------------------------------------------------------------------ Culture
{
  const html = stripComments(readFileSync(join(PAGES, "Culture.php"), "utf8"));
  const LABELS = { musique: "Musique", series: "Séries", jeux: "Jeux vidéo", "emission tv": "Émissions TV", sport: "Sport" };
  const groups = new Map();
  for (const [tag] of html.matchAll(/<img\b[^>]*>/gi)) {
    const src = attr(tag, "src");
    const m = src?.match(/img\/culture\/([^/]+)\/([^"]+)$/i);
    if (!m) continue;
    const [, cat, file] = m;
    const publicPath = `/img/culture/${cat}/${file}`;
    if (!existsSync(join(ROOT, "public", publicPath))) continue;
    const name = text(attr(tag, "title")) ?? text(attr(tag, "alt")) ?? file.replace(/\.\w+$/, "");
    if (!groups.has(cat)) groups.set(cat, new Map());
    groups.get(cat).set(publicPath, name.replace(/\b\w/g, (c) => c.toUpperCase()));
  }
  const culture = [...groups].map(([cat, items]) => ({
    slug: cat.replace(/\s+/g, "-"),
    label: LABELS[cat] ?? cat,
    items: [...items].map(([src, name]) => ({ name, src })),
  }));
  writeFileSync(join(OUT, "culture.json"), JSON.stringify(culture, null, 2) + "\n");
  console.log("culture:", culture.map((c) => `${c.label} (${c.items.length})`).join(", "));
}

// ----------------------------------------------------------------- À propos
{
  const html = stripComments(readFileSync(join(PAGES, "Apropos.php"), "utf8"))
    .replace(/<\?php[\s\S]*?\?>/g, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, "");
  const start = html.indexOf("LES GRANDES LIGNES");
  const endMarker = "depuis l'âge de 17 ans ou j'ai débuté dans les TIC.";
  const end = html.indexOf(endMarker, start) + endMarker.length;
  const raw = html.slice(html.indexOf(">", start) + 1, end);
  // gras sur les noms mis en avant (<strong>, <b>, <em>) → Markdown
  const md = raw
    .replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, t) => `**${t.trim()}**`)
    .replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, t) => `*${t.trim()}*`)
    .replace(/<(br|p|div)\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    // regroupe les lignes en paragraphes (une phrase qui se termine par un point clôt le paragraphe)
    .reduce((paras, line) => {
      const last = paras.at(-1);
      if (last && !/[.!?…]$/.test(last)) paras[paras.length - 1] = `${last} ${line}`;
      else paras.push(line);
      return paras;
    }, [])
    .join("\n\n")
    .replace(/\*\*\s*\*\*/g, "");

  const galleries = ["Entreprise", "Communaute", "Ecole", "Loisirs"]
    .filter((d) => existsSync(join(ROOT, "public", "img", "apropos", d)))
    .map((d) => ({
      slug: d.toLowerCase(),
      label: { Entreprise: "Entreprise", Communaute: "Communauté", Ecole: "École", Loisirs: "Loisirs" }[d],
      images: readdirSync(join(ROOT, "public", "img", "apropos", d))
        .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
        .sort()
        .map((f) => `/img/apropos/${d}/${f}`),
    }));

  writeFileSync(join(OUT, "about.md"), `${md}\n`);
  writeFileSync(join(OUT, "about-galleries.json"), JSON.stringify(galleries, null, 2) + "\n");
  console.log("à propos:", md.split("\n\n").length, "paragraphes,", galleries.map((g) => `${g.label} (${g.images.length})`).join(", "));
}
