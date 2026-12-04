"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { bool, lines, num, requireAdmin, slugify, str } from "@/lib/admin";
import { TAGS } from "@/lib/data";
import type { FormState } from "@/lib/form-state";
import { isPlatform } from "@/lib/site";
import { sessionClient } from "@/lib/supabase/server";

type Db = Awaited<ReturnType<typeof requireAdmin>>["db"];

function fail(error: { message: string } | null, context: string): void {
  if (error) {
    console.error(`[admin:${context}]`, error.message);
    throw new Error(`${context} : ${error.message}`);
  }
}

/** Slug libre dans la table : ajoute -2, -3… si un autre enregistrement l'utilise déjà. */
async function uniqueSlug(db: Db, table: "projects" | "posts", wanted: string, id: number | null) {
  const base = wanted || "sans-titre";
  const { data } = await db.from(table).select("id, slug").like("slug", `${base}%`);
  const taken = new Set((data ?? []).filter((r) => r.id !== id).map((r) => r.slug));
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

/** Champ datetime-local (sans fuseau) interprété à l'heure de Douala (UTC+1). */
const douala = (v: string | null) => (v && !/[zZ]|[+-]\d\d:?\d\d$/.test(v) ? `${v}+01:00` : v);

// ------------------------------------------------------------------- Auth
export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const email = str(form, "email");
  const password = str(form, "password");
  if (!email || !password) return { ok: false, message: "E-mail et mot de passe requis." };
  const db = await sessionClient();
  const { error } = await db.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, message: "Identifiants incorrects." };
  const { data: isAdmin } = await db.rpc("is_admin");
  if (!isAdmin) {
    await db.auth.signOut();
    return { ok: false, message: "Ce compte n'a pas accès à l'administration." };
  }
  const next = str(form, "next");
  redirect(next?.startsWith("/admin") ? next : "/admin");
}

export async function signOut() {
  const db = await sessionClient();
  await db.auth.signOut();
  redirect("/admin/login");
}

// ---------------------------------------------------------------- Projets
export async function saveProject(form: FormData) {
  const { db } = await requireAdmin();
  const id = num(form, "id");
  const title = str(form, "title") ?? "Sans titre";
  const platform = str(form, "platform") ?? "web";
  if (!isPlatform(platform)) throw new Error("Plateforme invalide");
  const row = {
    title,
    slug: await uniqueSlug(db, "projects", slugify(str(form, "slug") ?? title), id),
    kind: str(form, "kind") === "entreprise" ? "entreprise" : "freelance",
    platform,
    started_on: str(form, "started_on"),
    company: str(form, "company"),
    client_type: str(form, "client_type"),
    activity: str(form, "activity"),
    city: str(form, "city"),
    position: str(form, "position"),
    department: str(form, "department"),
    description: str(form, "description") ?? "",
    features: lines(str(form, "features")),
    languages: str(form, "languages"),
    frameworks: str(form, "frameworks"),
    tools: str(form, "tools"),
    ide: str(form, "ide"),
    dbms: str(form, "dbms"),
    analysis_method: str(form, "analysis_method"),
    architecture: str(form, "architecture"),
    deployment: str(form, "deployment"),
    size_mb: num(form, "size_mb"),
    url: str(form, "url"),
    source_url: str(form, "source_url"),
    published: bool(form, "published"),
    sort_order: num(form, "sort_order") ?? 0,
  };
  let projectId = id;
  if (id) {
    const { error } = await db.from("projects").update(row).eq("id", id);
    fail(error, "Mise à jour du projet");
  } else {
    const { data, error } = await db.from("projects").insert(row).select("id").single();
    fail(error, "Création du projet");
    projectId = data!.id;
  }
  updateTag(TAGS.projects);
  redirect(`/admin/projets/${projectId}?ok=1`);
}

export async function deleteProject(form: FormData) {
  const { db } = await requireAdmin();
  const id = num(form, "id");
  const { data: images } = await db.from("project_images").select("path").eq("project_id", id);
  const { error } = await db.from("projects").delete().eq("id", id);
  fail(error, "Suppression du projet");
  if (images?.length) await db.storage.from("media").remove(images.map((i) => i.path));
  updateTag(TAGS.projects);
  redirect("/admin/projets");
}

/** Enregistre une image déjà téléversée dans Storage par le navigateur. */
export async function addProjectImages(projectId: number, paths: string[]) {
  const { db } = await requireAdmin();
  const { data: last } = await db
    .from("project_images")
    .select("sort_order")
    .eq("project_id", projectId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const start = (last?.sort_order ?? -1) + 1;
  const { error } = await db
    .from("project_images")
    .insert(paths.map((path, i) => ({ project_id: projectId, path, sort_order: start + i })));
  fail(error, "Ajout d'images");
  updateTag(TAGS.projects);
}

export async function deleteProjectImage(form: FormData) {
  const { db } = await requireAdmin();
  const id = num(form, "id");
  const { data } = await db.from("project_images").delete().eq("id", id).select("path, project_id").single();
  if (data) await removeIfUnused(db, data.path);
  updateTag(TAGS.projects);
}

export async function moveProjectImage(form: FormData) {
  const { db } = await requireAdmin();
  const id = num(form, "id");
  const dir = str(form, "dir") === "up" ? -1 : 1;
  const { data: img } = await db.from("project_images").select("project_id").eq("id", id).single();
  if (!img) return;
  const { data: all } = await db.from("project_images").select("id").eq("project_id", img.project_id).order("sort_order");
  const ids = (all ?? []).map((r) => r.id);
  const i = ids.indexOf(id!);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  await Promise.all(ids.map((imgId, k) => db.from("project_images").update({ sort_order: k }).eq("id", imgId)));
  updateTag(TAGS.projects);
}

/** Supprime un fichier du bucket s'il n'est plus référencé nulle part. */
async function removeIfUnused(db: Db, path: string) {
  const [a, b, c] = await Promise.all([
    db.from("project_images").select("id", { count: "exact", head: true }).eq("path", path),
    db.from("posts").select("id", { count: "exact", head: true }).eq("cover_path", path),
    db.from("media").select("id", { count: "exact", head: true }).eq("path", path),
  ]);
  if (!a.count && !b.count && !c.count) await db.storage.from("media").remove([path]);
}

// ----------------------------------------------------------------- Articles
export async function savePost(form: FormData) {
  const { db } = await requireAdmin();
  const id = num(form, "id");
  const title = str(form, "title") ?? "Sans titre";
  const published = bool(form, "published");
  const row = {
    title,
    slug: await uniqueSlug(db, "posts", slugify(str(form, "slug") ?? title), id),
    excerpt: str(form, "excerpt"),
    content: str(form, "content") ?? "",
    cover_path: str(form, "cover_path"),
    keywords: (str(form, "keywords") ?? "")
      .split(/[;,]/)
      .map((k) => k.trim())
      .filter(Boolean),
    category_id: num(form, "category_id"),
    published,
    published_at: douala(str(form, "published_at")) ?? (published ? new Date().toISOString() : null),
  };
  let postId = id;
  if (id) {
    const { error } = await db.from("posts").update(row).eq("id", id);
    fail(error, "Mise à jour de l'article");
  } else {
    const { data, error } = await db.from("posts").insert(row).select("id").single();
    fail(error, "Création de l'article");
    postId = data!.id;
  }
  updateTag(TAGS.posts);
  redirect(`/admin/articles/${postId}?ok=1`);
}

export async function deletePost(form: FormData) {
  const { db } = await requireAdmin();
  const { data } = await db.from("posts").delete().eq("id", num(form, "id")).select("cover_path").single();
  if (data?.cover_path) await removeIfUnused(db, data.cover_path);
  updateTag(TAGS.posts);
  updateTag(TAGS.comments);
  redirect("/admin/articles");
}

export async function setPostCover(postId: number, paths: string[]) {
  const { db } = await requireAdmin();
  const { data: before } = await db.from("posts").select("cover_path").eq("id", postId).single();
  const { error } = await db.from("posts").update({ cover_path: paths[0] ?? null }).eq("id", postId);
  fail(error, "Image de couverture");
  if (before?.cover_path && before.cover_path !== paths[0]) await removeIfUnused(db, before.cover_path);
  updateTag(TAGS.posts);
}

export async function removePostCover(form: FormData) {
  await setPostCover(num(form, "id")!, []);
}

export async function saveCategory(form: FormData) {
  const { db } = await requireAdmin();
  const name = str(form, "name");
  if (!name) return;
  const id = num(form, "id");
  const row = { name, slug: slugify(name) };
  const { error } = id ? await db.from("post_categories").update(row).eq("id", id) : await db.from("post_categories").insert(row);
  fail(error, "Catégorie");
  updateTag(TAGS.posts);
}

export async function deleteCategory(form: FormData) {
  const { db } = await requireAdmin();
  const { error } = await db.from("post_categories").delete().eq("id", num(form, "id"));
  fail(error, "Suppression de catégorie");
  updateTag(TAGS.posts);
}

// ------------------------------------------------------------- Commentaires
const COMMENT_STATUSES = ["pending", "approved", "rejected", "spam"] as const;

export async function setCommentStatus(form: FormData) {
  const { db } = await requireAdmin();
  const status = str(form, "status") as (typeof COMMENT_STATUSES)[number];
  if (!COMMENT_STATUSES.includes(status)) throw new Error("Statut invalide");
  const { error } = await db.from("comments").update({ status }).eq("id", num(form, "id"));
  fail(error, "Modération");
  updateTag(TAGS.comments);
}

export async function deleteComment(form: FormData) {
  const { db } = await requireAdmin();
  const { error } = await db.from("comments").delete().eq("id", num(form, "id"));
  fail(error, "Suppression du commentaire");
  updateTag(TAGS.comments);
}

export async function replyComment(form: FormData) {
  const { db } = await requireAdmin();
  const parentId = num(form, "parent_id");
  const content = str(form, "content");
  if (!parentId || !content) return;
  const { data: parent } = await db.from("comments").select("post_id, parent_id").eq("id", parentId).single();
  if (!parent) throw new Error("Commentaire introuvable");
  const { error } = await db.from("comments").insert({
    post_id: parent.post_id,
    parent_id: parent.parent_id ?? parentId, // un seul niveau de réponses
    author_name: "Bertin Mounok",
    content,
    status: "approved",
    is_admin_reply: true,
  });
  fail(error, "Réponse");
  // répondre vaut validation du commentaire d'origine
  await db.from("comments").update({ status: "approved" }).eq("id", parentId).eq("status", "pending");
  updateTag(TAGS.comments);
}

// ------------------------------------------------------- Messages & devis
const INBOX_TABLES = { messages: "contact_messages", devis: "quote_requests" } as const;
const INBOX_STATUSES = ["new", "read", "answered", "archived", "spam"] as const;

export async function setInboxStatus(form: FormData) {
  const { db } = await requireAdmin();
  const table = INBOX_TABLES[str(form, "box") as keyof typeof INBOX_TABLES];
  const status = str(form, "status") as (typeof INBOX_STATUSES)[number];
  if (!table || !INBOX_STATUSES.includes(status)) throw new Error("Paramètres invalides");
  const { error } = await db.from(table).update({ status }).eq("id", num(form, "id"));
  fail(error, "Statut");
}

export async function deleteInboxItem(form: FormData) {
  const { db } = await requireAdmin();
  const table = INBOX_TABLES[str(form, "box") as keyof typeof INBOX_TABLES];
  if (!table) throw new Error("Paramètres invalides");
  const { error } = await db.from(table).delete().eq("id", num(form, "id"));
  fail(error, "Suppression");
}

export async function deleteSubscriber(form: FormData) {
  const { db } = await requireAdmin();
  const { error } = await db.from("newsletter_subscribers").delete().eq("id", num(form, "id"));
  fail(error, "Désinscription");
}

// ------------------------------------------------- Accueil : médias, agenda
const PLACEMENTS = ["hero", "top", "middle", "bottom", "footer"] as const;

export async function addMedia(page: "home" | "about", placement: string, paths: string[]) {
  const { db } = await requireAdmin();
  if (!PLACEMENTS.includes(placement as (typeof PLACEMENTS)[number])) throw new Error("Emplacement invalide");
  const { error } = await db.from("media").insert(paths.map((path) => ({ page, placement, path, sort_order: Date.now() % 1e9 })));
  fail(error, "Ajout de média");
  updateTag(TAGS.home);
}

export async function saveMedia(form: FormData) {
  const { db } = await requireAdmin();
  const placement = str(form, "placement");
  if (!PLACEMENTS.includes(placement as (typeof PLACEMENTS)[number])) throw new Error("Emplacement invalide");
  const { error } = await db
    .from("media")
    .update({ title: str(form, "title"), description: str(form, "description"), placement, sort_order: num(form, "sort_order") ?? 0 })
    .eq("id", num(form, "id"));
  fail(error, "Média");
  updateTag(TAGS.home);
}

export async function deleteMedia(form: FormData) {
  const { db } = await requireAdmin();
  const { data } = await db.from("media").delete().eq("id", num(form, "id")).select("path").single();
  if (data) await removeIfUnused(db, data.path);
  updateTag(TAGS.home);
}

export async function saveAgenda(form: FormData) {
  const { db } = await requireAdmin();
  const id = num(form, "id");
  const row = { label: str(form, "label") ?? "", starts_at: douala(str(form, "starts_at")), ends_at: douala(str(form, "ends_at")) };
  const { error } = id ? await db.from("agenda_items").update(row).eq("id", id) : await db.from("agenda_items").insert(row);
  fail(error, "Agenda");
  updateTag(TAGS.home);
}

export async function deleteAgenda(form: FormData) {
  const { db } = await requireAdmin();
  const { error } = await db.from("agenda_items").delete().eq("id", num(form, "id"));
  fail(error, "Agenda");
  updateTag(TAGS.home);
}

export async function saveOngoing(form: FormData) {
  const { db } = await requireAdmin();
  const id = num(form, "id");
  const row = { title: str(form, "title") ?? "", description: str(form, "description") ?? "", published: bool(form, "published") };
  const { error } = id ? await db.from("ongoing_projects").update(row).eq("id", id) : await db.from("ongoing_projects").insert(row);
  fail(error, "Projet en cours");
  updateTag(TAGS.home);
}

export async function deleteOngoing(form: FormData) {
  const { db } = await requireAdmin();
  const { error } = await db.from("ongoing_projects").delete().eq("id", num(form, "id"));
  fail(error, "Projet en cours");
  updateTag(TAGS.home);
}

// ------------------------------------------------- Services & catalogue
export async function saveService(form: FormData) {
  const { db } = await requireAdmin();
  const { error } = await db
    .from("services")
    .update({
      title: str(form, "title") ?? "",
      description: str(form, "description") ?? "",
      technology: str(form, "technology"),
      technology_version: str(form, "technology_version"),
    })
    .eq("id", num(form, "id"));
  fail(error, "Service");
  updateTag(TAGS.services);
}

export async function saveModule(form: FormData) {
  const { db } = await requireAdmin();
  const id = num(form, "id");
  const row = {
    title: str(form, "title") ?? "",
    description: str(form, "description") ?? "",
    category_id: num(form, "category_id"),
    indicative_price: num(form, "indicative_price"),
    active: bool(form, "active"),
  };
  let moduleId = id;
  if (id) {
    const { error } = await db.from("quote_modules").update(row).eq("id", id);
    fail(error, "Module");
  } else {
    const { data, error } = await db.from("quote_modules").insert(row).select("id").single();
    fail(error, "Module");
    moduleId = data!.id;
  }
  const platforms = form.getAll("platforms").map(String).filter(isPlatform);
  await db.from("quote_module_platforms").delete().eq("module_id", moduleId);
  if (platforms.length) {
    const { error } = await db.from("quote_module_platforms").insert(platforms.map((platform) => ({ module_id: moduleId, platform })));
    fail(error, "Plateformes du module");
  }
  updateTag(TAGS.services);
}

export async function deleteModule(form: FormData) {
  const { db } = await requireAdmin();
  const { error } = await db.from("quote_modules").delete().eq("id", num(form, "id"));
  // un module déjà demandé dans un devis ne peut pas être supprimé : on le désactive
  if (error) {
    await db.from("quote_modules").update({ active: false }).eq("id", num(form, "id"));
  }
  updateTag(TAGS.services);
}
