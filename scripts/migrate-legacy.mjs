#!/usr/bin/env node
// Convertit le dump MySQL legacy (bertin_dev_db.sql) en :
//   - supabase/seed.sql            : contenu public (aucune donnée personnelle)
//   - scripts/out/private-seed.sql : newsletter + messages (NON versionné)
//   - scripts/out/storage/**       : images à envoyer dans le bucket `media`
//   - public/img/**                : images statiques du site
// Usage : node scripts/migrate-legacy.mjs [chemin/du/dump.sql]

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseDump } from "./lib/mysql-dump.mjs";
import { bbcodeToMarkdown, paragraph, slugify, text, unixToIso } from "./lib/clean.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DUMP = resolve(process.argv[2] ?? join(ROOT, "bertin_dev_db.sql"));
const LEGACY_IMG = join(ROOT, "legacy", "Public", "img");
const OUT = join(ROOT, "scripts", "out");
const STORAGE_OUT = join(OUT, "storage");

const t = parseDump(DUMP);
const rows = (name) => t[name]?.rows ?? [];
const warnings = [];

// ---------------------------------------------------------------- helpers SQL
const lit = (v) => {
  if (v == null || v === "") return "null";
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : "null";
  if (typeof v === "boolean") return v ? "true" : "false";
  if (Array.isArray(v)) return v.length ? `array[${v.map(lit).join(", ")}]::text[]` : "'{}'::text[]";
  return `'${String(v).replace(/'/g, "''")}'`;
};
const insert = (table, list, { overriding = true } = {}) => {
  if (!list.length) return `-- ${table} : aucune ligne\n`;
  const cols = Object.keys(list[0]);
  const values = list.map((r) => `  (${cols.map((c) => lit(r[c])).join(", ")})`).join(",\n");
  return `insert into public.${table} (${cols.join(", ")})${overriding ? " overriding system value" : ""} values\n${values};\n`;
};
const resetIdentity = (table) =>
  `select setval(pg_get_serial_sequence('public.${table}', 'id'), coalesce((select max(id) from public.${table}), 0) + 1, false);\n`;

// ------------------------------------------------------------- helpers images
const staged = new Set();
/** Copie une image legacy vers scripts/out/storage/<dossier>/<fichier> et renvoie le chemin de stockage. */
function stage(legacyPath, folder) {
  if (!legacyPath) return null;
  const file = basename(String(legacyPath).trim().replace(/\\/g, "/"));
  if (!file || !file.includes(".")) return null;
  const candidates = [
    join(LEGACY_IMG, folder === "projects" ? "portfolio" : folder === "blog" ? "blog_img" : "Accueil", file),
  ];
  const src = candidates.find((p) => existsSync(p));
  if (!src) {
    warnings.push(`image introuvable : ${legacyPath}`);
    return null;
  }
  const storagePath = `${folder}/${file}`;
  if (!staged.has(storagePath)) {
    mkdirSync(join(STORAGE_OUT, folder), { recursive: true });
    cpSync(src, join(STORAGE_OUT, storagePath));
    staged.add(storagePath);
  }
  return storagePath;
}

const PLATFORM = { web: "web", mobile: "mobile", windows: "windows" };
const uniqueSlug = (() => {
  const seen = new Set();
  return (base) => {
    let s = base || "element";
    for (let i = 2; seen.has(s); i++) s = `${base}-${i}`;
    seen.add(s);
    return s;
  };
})();

// ------------------------------------------------------------------ projects
const projects = [];
const projectImages = [];
for (const r of rows("body")) {
  const platform = PLATFORM[String(r.type_app).toLowerCase().trim()];
  if (!platform) {
    warnings.push(`projet ${r.id_body} : plateforme inconnue « ${r.type_app} »`);
    continue;
  }
  const kind = r.statut === "1" ? "freelance" : "entreprise";
  const company = text(r.entreprise) ?? text(r.nom_entite);
  const title = text(r.app_dev) ?? "Projet";
  const none = (v) => {
    const s = text(v);
    return s && !/^(aucun|aucune|xxxx)$/i.test(s) ? s : null;
  };
  const size = Number.parseFloat(String(r.taille).replace(",", "."));
  projects.push({
    id: r.id_body,
    slug: uniqueSlug(slugify(`${title} ${company ?? ""}`)),
    title,
    kind,
    platform,
    started_on: /^\d{4}-\d{2}-\d{2}$/.test(r.annee) && r.annee !== "0000-00-00" ? r.annee : null,
    company,
    client_type: none(r.entite),
    activity: none(r.activite),
    city: none(r.ville),
    position: none(r.poste_occupe),
    department: none(r.section),
    description: paragraph(r.travaux_effectue) ?? "",
    // "-Ajout-Quitter-…" : séparateur « - » sauf dans les mots composés (plate-forme, multi-utilisateur…)
    features: (paragraph(r.fonctionnalites) ?? "")
      .split(/\n|(?:^|(?<=[^\s-]))-(?!(?:forme|utilisateur|end|platform|commerce|mail|ligne)\b)|\s-\s/i)
      .map((f) => f.replace(/^[\s\-•]+/, "").trim())
      .filter((f) => f.length > 1),
    languages: none(r.langage),
    frameworks: none(r.framework),
    tools: none(r.outils),
    ide: none(r.ide),
    dbms: none(r.sgbd),
    analysis_method: none(r.methode_analyse),
    architecture: none(r.architecture),
    deployment: none(r.deploiement),
    size_mb: Number.isFinite(size) && size > 0 ? size : null,
    url: none(r.url),
    source_url: none(r.code_source),
    published: true,
    created_at: unixToIso(r.date_create) ?? new Date().toISOString(),
  });
  // captures : "img/portfolio/a.png-img/portfolio/b.png-" ou "../Public/img/…"
  const shots = String(r.screenshot_App ?? "")
    .split(/-(?=(?:\.\.\/Public\/)?img\/)|-$/)
    .map((s) => s.trim())
    .filter(Boolean);
  shots.forEach((shot, i) => {
    const path = stage(shot, "projects");
    if (path) projectImages.push({ project_id: r.id_body, path, alt: `${title} — capture ${i + 1}`, sort_order: i });
  });
}

// ---------------------------------------------------------------------- blog
const categories = rows("categorie").map((r) => ({
  id: r.id_categorie,
  name: text(r.libelle).replace(/^Actuces/, "Astuces"),
  slug: uniqueSlug(slugify(text(r.libelle).replace(/^Actuces/, "Astuces"))),
}));

const posts = rows("sujets").map((r) => {
  const title = text(r.titre);
  const content = bbcodeToMarkdown(r.paragraphe);
  const plain = content.replace(/[*_`#>[\]()!-]/g, "").replace(/\s+/g, " ").trim();
  return {
    id: r.id_sujet,
    slug: uniqueSlug(slugify(title)),
    title,
    excerpt: plain.length > 220 ? `${plain.slice(0, 217).replace(/\s+\S*$/, "")}…` : plain,
    content,
    cover_path: stage(r.image, "blog"),
    keywords: String(text(r.mot_cles) ?? "")
      .split(";")
      .map((k) => k.trim())
      .filter(Boolean),
    category_id: r.ref_id_categorie || null,
    published: true,
    published_at: new Date(String(r.date_enreg).replace(" ", "T") + "Z").toISOString(),
    created_at: new Date(String(r.date_enreg).replace(" ", "T") + "Z").toISOString(),
  };
});

// Commentaires : on ne garde que le prénom + initiale (pas d'e-mail)
const accounts = new Map(rows("compte").map((r) => [r.id_compte, r]));
const displayName = (id) => {
  const a = accounts.get(id);
  if (!a) return "Visiteur";
  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "");
  const first = cap(text(a.prenom) ?? "");
  const last = text(a.nom) ?? "";
  return [first, last ? `${last.charAt(0).toUpperCase()}.` : ""].filter(Boolean).join(" ") || "Visiteur";
};
const adminEmail = rows("admin")[0]?.email?.toLowerCase();
const comments = rows("comments").map((r) => {
  const isAdmin = accounts.get(r.ref_id_compte)?.email?.toLowerCase() === adminEmail;
  return {
    id: r.id_commentaires,
    post_id: r.ref_id_sujet,
    author_name: isAdmin ? "Bertin Mounok" : displayName(r.ref_id_compte),
    content: paragraph(r.commentaires),
    status: "approved",
    is_admin_reply: isAdmin,
    created_at: unixToIso(r.data_ajout_commentaires),
  };
});

// ---------------------------------------------------------- accueil / à propos
const PLACEMENT = { "extreme haut": "hero", haut: "top", milieu: "middle", bas: "bottom", "extreme bas": "footer" };
const media = rows("images")
  .map((r) => {
    const page = r.ref_id_page === 6 ? "about" : r.ref_id_page === 1 ? "home" : null;
    const placement = PLACEMENT[String(r.destination).toLowerCase().trim()];
    const path = stage(r.chemin, page === "about" ? "about" : "home");
    if (!page || !placement || !path) return null;
    return {
      id: r.id_img,
      page,
      placement,
      path,
      title: text(r.title),
      description: paragraph(r.description),
      sort_order: r.id_img,
      created_at: unixToIso(r.date_ajout),
    };
  })
  .filter(Boolean);
// `stage` cherche dans Accueil/ : les images "about" y sont aussi rangées.

const agenda = rows("agenda").map((r) => ({
  id: r.id_agenda,
  label: text(r.libelle),
  starts_at: unixToIso(r.debut),
  ends_at: unixToIso(r.fin),
  created_at: unixToIso(r.date_creation),
}));

const ongoing = rows("projets_encours").map((r) => ({
  id: r.id_projet,
  title: text(r.titre).replace(/^./, (c) => c.toUpperCase()),
  description: paragraph(r.description) ?? "",
  published: true,
  created_at: unixToIso(r.date_creation),
}));

// ------------------------------------------------------- services & devis
// outils_technique : 1 → mobile, 2 → web, 3 → windows
const toolPlatform = new Map(
  rows("outils_technique").map((r) => [r.id_outils, PLATFORM[String(r.libelle).toLowerCase()]]),
);
const SERVICE_TEXT = {
  web: { title: "Applications Web", description: "Sites vitrines, plateformes et applications web sur mesure : analyse, conception, implémentation et déploiement." },
  mobile: { title: "Applications Mobile", description: "Applications Android natives et multiplateformes : analyse, conception, implémentation et déploiement." },
  windows: { title: "Applications Windows", description: "Logiciels de bureau et progiciels de gestion (ERP) : analyse, conception, implémentation et déploiement." },
};
const services = rows("outils_technique").map((r, i) => {
  const platform = toolPlatform.get(r.id_outils);
  return {
    id: i + 1,
    platform,
    ...SERVICE_TEXT[platform],
    technology: text(r.description),
    technology_version: text(r.version),
    sort_order: { web: 1, mobile: 2, windows: 3 }[platform],
  };
});

const moduleCategories = rows("cat_module_client").map((r, i) => ({
  id: r.id_cat_module_client,
  name: text(r.libelle).replace(/^./, (c) => c.toUpperCase()),
  sort_order: i,
}));

const modules = rows("module_admin")
  .filter((r) => !r.date_supp)
  .map((r) => ({
    id: r.id_module_admin,
    category_id: r.ref_id_cat_module_client,
    title: text(r.libelle),
    description: paragraph(r.description) ?? "",
    indicative_price: r.estimation || null,
    active: true,
    created_at: unixToIso(r.date_ajout),
  }));
const moduleIds = new Set(modules.map((m) => m.id));
const modulePlatforms = [];
const seenMP = new Set();
for (const r of rows("module_outils")) {
  const platform = toolPlatform.get(r.ref_id_outils_tech);
  const key = `${r.ref_id_module_admin}:${platform}`;
  if (!platform || !moduleIds.has(r.ref_id_module_admin) || seenMP.has(key) || r.date_supp) continue;
  seenMP.add(key);
  modulePlatforms.push({ module_id: r.ref_id_module_admin, platform });
}

const solutionCategories = rows("categorie_solution").map((r, i) => ({
  id: r.id_cat_solution,
  name: text(r.intitule),
  description: text(r.description),
  sort_order: i,
}));
const solutions = rows("solutions").map((r, i) => ({
  id: r.id_solutions,
  category_id: r.ref_cat_solution,
  title: text(r.intitule),
  summary: text(r.description),
  sort_order: i,
}));

// ----------------------------------------------------------------- seed.sql
const seed = [
  "-- Généré par scripts/migrate-legacy.mjs — ne pas éditer à la main.",
  `-- Source : ${basename(DUMP)} — ${new Date().toISOString()}`,
  "begin;",
  insert("post_categories", categories),
  insert("posts", posts),
  insert("comments", comments),
  insert("projects", projects),
  insert("project_images", projectImages, { overriding: false }),
  insert("media", media),
  insert("agenda_items", agenda),
  insert("ongoing_projects", ongoing),
  insert("services", services),
  insert("quote_module_categories", moduleCategories),
  insert("quote_modules", modules),
  insert("quote_module_platforms", modulePlatforms, { overriding: false }),
  insert("solution_categories", solutionCategories),
  insert("solutions", solutions),
  ...[
    "post_categories", "posts", "comments", "projects", "project_images", "media", "agenda_items",
    "ongoing_projects", "services", "quote_module_categories", "quote_modules", "solution_categories", "solutions",
  ].map(resetIdentity),
  "commit;",
  "",
].join("\n");

// ------------------------------------------------------- private-seed.sql
const newsletter = rows("newsletter")
  .map((r) => ({ email: String(r.email_newsletter).trim().toLowerCase(), created_at: unixToIso(r.date_enreg) }))
  .filter((r) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(r.email));
const messages = rows("visiteur").map((r) => ({
  name: text(r.nom_prenom_visiteur) ?? "Inconnu",
  email: String(r.email_visiteur).trim().toLowerCase(),
  message: paragraph(r.message_visiteur) ?? "",
  status: "read",
  created_at: unixToIso(r.heure_envoi_msg_admin),
}));
const privateSeed = [
  "-- DONNÉES PERSONNELLES — ne pas versionner. À exécuter manuellement si besoin.",
  "begin;",
  insert("newsletter_subscribers", newsletter, { overriding: false }).replace(";\n", "\non conflict (email) do nothing;\n"),
  insert("contact_messages", messages, { overriding: false }),
  "commit;",
  "",
].join("\n");

// ------------------------------------------------------ images statiques
const STATIC_DIRS = ["culture", "competences", "apropos", "socials", "icons"];
const PUBLIC_IMG = join(ROOT, "public", "img");
for (const d of STATIC_DIRS) {
  cpSync(join(LEGACY_IMG, d), join(PUBLIC_IMG, d), {
    recursive: true,
    filter: (src) => !/\.(php|txt|db)$/i.test(src) && !/Thumbs\.db$/i.test(src),
  });
}
for (const f of ["bertin-mounok.png", "pattern15.png"]) cpSync(join(LEGACY_IMG, f), join(PUBLIC_IMG, f));

// ------------------------------------------------------------------ écriture
mkdirSync(OUT, { recursive: true });
writeFileSync(join(ROOT, "supabase", "seed.sql"), seed);
writeFileSync(join(OUT, "private-seed.sql"), privateSeed);

console.log(
  [
    `projets: ${projects.length} (images: ${projectImages.length})`,
    `articles: ${posts.length}, catégories: ${categories.length}, commentaires: ${comments.length}`,
    `médias: ${media.length}, agenda: ${agenda.length}, projets en cours: ${ongoing.length}`,
    `services: ${services.length}, modules de devis: ${modules.length} (${modulePlatforms.length} liens plateforme)`,
    `solutions: ${solutions.length} (${solutionCategories.length} catégories)`,
    `privé → newsletter: ${newsletter.length}, messages: ${messages.length}`,
    `images à téléverser: ${staged.size} → ${STORAGE_OUT}`,
  ].join("\n"),
);
if (warnings.length) console.warn(`\n${warnings.length} avertissement(s):\n- ${warnings.join("\n- ")}`);
