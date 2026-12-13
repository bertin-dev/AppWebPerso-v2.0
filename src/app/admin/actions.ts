"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { bool, lines, num, requireAdmin, slugify, str } from "@/lib/admin";
import { TAGS } from "@/lib/data";
import { toDesign } from "@/lib/cards";
import type { FormState } from "@/lib/form-state";
import { isPlatform } from "@/lib/site";
import { createClient } from "@supabase/supabase-js";
import { sessionClient } from "@/lib/supabase/server";
import { newsletterEmail, newsletterSecretConfigured } from "@/lib/newsletter";
import { Resend } from "resend";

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

/** Change le mot de passe du compte connecté, après vérification de l'actuel. */
export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const { db, email } = await requireAdmin();
  const current = str(form, "current");
  const next = str(form, "password");
  const confirm = str(form, "confirm");
  if (!email || !current) return { ok: false, message: "Saisissez votre mot de passe actuel." };
  if (!next || next.length < 12) return { ok: false, message: "Le nouveau mot de passe doit contenir au moins 12 caractères." };
  if (next !== confirm) return { ok: false, message: "Les deux mots de passe ne correspondent pas." };
  if (next === current) return { ok: false, message: "Choisissez un mot de passe différent de l'actuel." };

  // Vérifie l'ancien mot de passe sans toucher aux cookies de session
  const check = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error: wrong } = await check.auth.signInWithPassword({ email, password: current });
  if (wrong) return { ok: false, message: "Mot de passe actuel incorrect." };
  await check.auth.signOut();

  const { error } = await db.auth.updateUser({ password: next });
  if (error) return { ok: false, message: `Échec : ${error.message}` };
  return { ok: true, message: "Mot de passe modifié. Utilisez-le à votre prochaine connexion." };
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
    challenge: str(form, "challenge"),
    solution: str(form, "solution"),
    results: str(form, "results"),
    seo_title: str(form, "seo_title"),
    seo_description: str(form, "seo_description"),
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

export async function saveProjectImageAlt(form: FormData) {
  const { db } = await requireAdmin();
  const { error } = await db.from("project_images").update({ alt: str(form, "alt") }).eq("id", num(form, "id"));
  fail(error, "Texte alternatif");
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
  const notify = bool(form, "notify");
  const announced = notify ? await announcePost(db, postId!) : null;
  redirect(`/admin/articles/${postId}?ok=1${notify ? `&nl=${announced ?? "non"}` : ""}`);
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

/** Étapes commerciales d'une demande de devis (migration 20261206000000_quote_pipeline.sql). */
const QUOTE_STAGES = ["to_quote", "sent", "negotiation", "won", "lost"] as const;

export async function saveQuoteTracking(form: FormData) {
  const { db } = await requireAdmin();
  const id = num(form, "id");
  const stage = str(form, "stage") as (typeof QUOTE_STAGES)[number];
  if (!id || !QUOTE_STAGES.includes(stage)) throw new Error("Paramètres invalides");
  const amount = num(form, "amount");
  const followUp = str(form, "follow_up_on");
  const { data: before } = await db.from("quote_requests").select("stage").eq("id", id).maybeSingle();
  const { error } = await db
    .from("quote_requests")
    .update({
      stage,
      amount: amount == null ? null : Math.max(0, Math.round(amount)),
      // plus de relance une fois le devis gagné ou perdu
      follow_up_on: stage === "won" || stage === "lost" ? null : /^\d{4}-\d{2}-\d{2}$/.test(followUp ?? "") ? followUp : null,
      notes: str(form, "notes"),
      ...(before?.stage !== stage ? { stage_updated_at: new Date().toISOString() } : {}),
    })
    .eq("id", id);
  fail(error, "Suivi du devis");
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

/**
 * Envoie une campagne à tous les abonnés (ou seulement à l'admin en mode test),
 * par lots de 100 via l'API batch de Resend, puis l'enregistre dans l'historique.
 */
export async function sendNewsletter(_: FormState, form: FormData): Promise<FormState> {
  const { db, email: adminEmail } = await requireAdmin();
  const subject = str(form, "subject");
  const body = str(form, "body");
  const test = bool(form, "test");
  if (!subject || !body) return { ok: false, message: "Sujet et contenu requis." };
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  if (!apiKey || !from) return { ok: false, message: "RESEND_API_KEY et MAIL_FROM doivent être définis (variables d'environnement)." };
  if (!newsletterSecretConfigured()) return { ok: false, message: "Définissez NEWSLETTER_SECRET (signature des liens de désinscription)." };

  let recipients: string[];
  if (test) {
    const to = adminEmail ?? process.env.CONTACT_TO_EMAIL;
    if (!to) return { ok: false, message: "Aucune adresse pour l'envoi de test." };
    recipients = [to];
  } else {
    const { data, error } = await db.from("newsletter_subscribers").select("email");
    if (error) return { ok: false, message: `Lecture des abonnés : ${error.message}` };
    recipients = [...new Set((data ?? []).map((r) => String(r.email).toLowerCase()))];
    if (recipients.length === 0) return { ok: false, message: "Aucun abonné." };
  }

  const { sent, failed } = await deliver(recipients, test ? `[TEST] ${subject}` : subject, body, apiKey, from);

  if (test) {
    return failed
      ? { ok: false, message: "Échec de l'envoi de test (voir les journaux)." }
      : { ok: true, message: `E-mail de test envoyé à ${recipients[0]}.` };
  }
  const { error } = await db.from("newsletter_campaigns").insert({ subject, body, recipients: sent, failed });
  if (error) console.error("[newsletter:history]", error.message);
  return failed
    ? { ok: sent > 0, message: `${sent} envoi(s) réussi(s), ${failed} échec(s).` }
    : { ok: true, message: `Newsletter envoyée à ${sent} abonné(s).` };
}

/** Envoi par lots de 100 (API batch de Resend), avec lien de désinscription personnel. */
async function deliver(recipients: string[], subject: string, body: string, apiKey: string, from: string) {
  const resend = new Resend(apiKey);
  let sent = 0;
  let failed = 0;
  for (let i = 0; i < recipients.length; i += 100) {
    const chunk = recipients.slice(i, i + 100);
    const { data, error } = await resend.batch.send(
      chunk.map((to) => {
        const { html, text, unsub } = newsletterEmail(subject, body, to);
        return {
          from,
          to,
          subject,
          html,
          text,
          headers: { "List-Unsubscribe": `<${unsub}>` },
        };
      }),
    );
    if (error) {
      console.error("[newsletter:send]", error);
      failed += chunk.length;
    } else {
      sent += data?.data?.length ?? chunk.length;
    }
  }
  return { sent, failed };
}

/** Annonce un article publié à tous les abonnés (une seule fois par article). Renvoie le nombre d'envois. */
async function announcePost(db: Db, postId: number): Promise<number | null> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  if (!apiKey || !from || !newsletterSecretConfigured()) return null;
  const { data: post } = await db
    .from("posts")
    .select("title, slug, excerpt, published, published_at, newsletter_sent_at")
    .eq("id", postId)
    .maybeSingle();
  // déjà envoyé, non publié, ou programmé dans le futur : on n'envoie pas
  if (!post?.published || post.newsletter_sent_at || (post.published_at && new Date(post.published_at) > new Date())) return null;
  const { data: subs } = await db.from("newsletter_subscribers").select("email");
  const recipients = [...new Set((subs ?? []).map((r) => String(r.email).toLowerCase()))];
  if (!recipients.length) return 0;
  // on marque d'abord : un double clic ne doit pas provoquer un double envoi
  const { data: claimed } = await db
    .from("posts")
    .update({ newsletter_sent_at: new Date().toISOString() })
    .eq("id", postId)
    .is("newsletter_sent_at", null)
    .select("id");
  if (!claimed?.length) return null;
  const subject = `Nouvel article : ${post.title}`;
  const body = [post.excerpt ?? "Un nouvel article vient d'être publié sur le blog.", `[Lire l'article →](/blog/${post.slug})`].join("\n\n");
  const { sent, failed } = await deliver(recipients, subject, body, apiKey, from);
  const { error } = await db.from("newsletter_campaigns").insert({ subject, body, recipients: sent, failed });
  if (error) console.error("[newsletter:history]", error.message);
  return sent;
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

// ------------------------------------------------------------------- CV
/** Liste saisie « a, b, c » → tableau. */
function list(form: FormData, key: string): string[] {
  return (str(form, key) ?? "")
    .split(/[,;\n]/)
    .map((v) => v.trim())
    .filter(Boolean);
}

type CvTable = "experiences" | "missions" | "skill_groups" | "skills" | "education" | "certifications";

async function upsertCv(db: Db, table: CvTable, id: number | null, row: Record<string, unknown>) {
  const { error } = id ? await db.from(table).update(row).eq("id", id) : await db.from(table).insert(row);
  fail(error, `Enregistrement (${table})`);
  updateTag(TAGS.cv);
}

async function deleteCv(db: Db, table: CvTable, id: number | null) {
  const { error } = await db.from(table).delete().eq("id", id);
  fail(error, `Suppression (${table})`);
  updateTag(TAGS.cv);
}

export async function saveProfile(form: FormData) {
  const { db } = await requireAdmin();
  const languages = (str(form, "languages") ?? "")
    .split(/\r?\n/)
    .map((l) => l.split(":").map((v) => v.trim()))
    .filter(([name]) => name)
    .map(([name, level]) => ({ name, level: level ?? "" }));
  const { error } = await db.from("profile").upsert({
    id: 1,
    full_name: str(form, "full_name") ?? "",
    headline: str(form, "headline") ?? "",
    years_experience: num(form, "years_experience") ?? 0,
    summary: str(form, "summary") ?? "",
    languages,
    award_label: str(form, "award_label"),
    award_year: str(form, "award_year"),
    award_project: str(form, "award_project"),
    available: bool(form, "available"),
    client_countries: list(form, "client_countries"),
  });
  fail(error, "Profil");
  updateTag(TAGS.cv);
}

export async function saveExperience(form: FormData) {
  const { db } = await requireAdmin();
  const start = str(form, "started_on"); // AAAA-MM
  await upsertCv(db, "experiences", num(form, "id"), {
    role: str(form, "role") ?? "",
    company: str(form, "company") ?? "",
    place: str(form, "place"),
    period: str(form, "period") ?? "",
    started_on: start ? `${start}-01` : null,
    summary: str(form, "summary"),
    stack: list(form, "stack"),
    url: str(form, "url"),
    sort_order: num(form, "sort_order") ?? 0,
    published: bool(form, "published"),
  });
}

export async function deleteExperience(form: FormData) {
  const { db } = await requireAdmin();
  await deleteCv(db, "experiences", num(form, "id"));
}

export async function saveMission(form: FormData) {
  const { db } = await requireAdmin();
  await upsertCv(db, "missions", num(form, "id"), {
    experience_id: num(form, "experience_id"),
    name: str(form, "name") ?? "",
    role: str(form, "role"),
    period: str(form, "period"),
    location: str(form, "location"),
    text: str(form, "text") ?? "",
    stack: list(form, "stack"),
    platforms: list(form, "platforms"),
    achievements: lines(str(form, "achievements")),
    url: str(form, "url"),
    android_url: str(form, "android_url"),
    ios_url: str(form, "ios_url"),
    outcome: str(form, "outcome"),
    badge: str(form, "badge"),
    sort_order: num(form, "sort_order") ?? 0,
    published: bool(form, "published"),
  });
}

export async function deleteMission(form: FormData) {
  const { db } = await requireAdmin();
  await deleteCv(db, "missions", num(form, "id"));
}

export async function saveSkillGroup(form: FormData) {
  const { db } = await requireAdmin();
  const kind = str(form, "kind");
  await upsertCv(db, "skill_groups", num(form, "id"), {
    title: str(form, "title") ?? "",
    kind: kind === "tools" || kind === "badges" ? kind : "stack",
    sort_order: num(form, "sort_order") ?? 0,
  });
}

export async function deleteSkillGroup(form: FormData) {
  const { db } = await requireAdmin();
  await deleteCv(db, "skill_groups", num(form, "id"));
}

/** Récupère le logo d'une marque sur simpleicons.org (tracé SVG + couleur). */
async function fetchSimpleIcon(slug: string): Promise<{ path: string; hex: string } | null> {
  try {
    const res = await fetch(`https://cdn.simpleicons.org/${encodeURIComponent(slug)}`, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    const svg = await res.text();
    const path = svg.match(/<path[^>]*\sd="([^"]+)"/)?.[1];
    const hex = svg.match(/fill="#([0-9a-fA-F]{6})"/)?.[1];
    return path ? { path, hex: hex ?? "192730" } : null;
  } catch {
    return null;
  }
}

export async function saveSkill(form: FormData) {
  const { db } = await requireAdmin();
  const id = num(form, "id");
  const si = str(form, "si")?.toLowerCase().replace(/[^a-z0-9]/g, "") || null;
  let icon: { icon_svg: string | null; icon_hex: string | null } = { icon_svg: null, icon_hex: null };
  if (si) {
    // Ne retélécharge le logo que si l'identifiant a changé
    const { data: before } = id ? await db.from("skills").select("si, icon_svg, icon_hex").eq("id", id).maybeSingle() : { data: null };
    if (before?.si === si && before.icon_svg) icon = { icon_svg: before.icon_svg, icon_hex: before.icon_hex };
    else {
      const found = await fetchSimpleIcon(si);
      if (found) icon = { icon_svg: found.path, icon_hex: found.hex };
    }
  }
  await upsertCv(db, "skills", id, {
    group_id: num(form, "group_id"),
    name: str(form, "name") ?? "",
    note: str(form, "note"),
    si,
    ...icon,
    icon_path: str(form, "icon_path"),
    sort_order: num(form, "sort_order") ?? 0,
  });
}

export async function deleteSkill(form: FormData) {
  const { db } = await requireAdmin();
  await deleteCv(db, "skills", num(form, "id"));
}

export async function saveEducation(form: FormData) {
  const { db } = await requireAdmin();
  await upsertCv(db, "education", num(form, "id"), {
    years: str(form, "years") ?? "",
    title: str(form, "title") ?? "",
    school: str(form, "school") ?? "",
    note: str(form, "note"),
    sort_order: num(form, "sort_order") ?? 0,
  });
}

export async function deleteEducation(form: FormData) {
  const { db } = await requireAdmin();
  await deleteCv(db, "education", num(form, "id"));
}

export async function saveCertification(form: FormData) {
  const { db } = await requireAdmin();
  await upsertCv(db, "certifications", num(form, "id"), {
    title: str(form, "title") ?? "",
    issuer: str(form, "issuer") ?? "",
    year: str(form, "year"),
    text: str(form, "text"),
    url: str(form, "url"),
    sort_order: num(form, "sort_order") ?? 0,
  });
}

export async function deleteCertification(form: FormData) {
  const { db } = await requireAdmin();
  await deleteCv(db, "certifications", num(form, "id"));
}

/** Image personnalisée d'une compétence (logo absent de simple-icons). */
export async function setSkillIcon(skillId: number, paths: string[]) {
  const { db } = await requireAdmin();
  const { error } = await db.from("skills").update({ icon_path: paths[0] ?? null }).eq("id", skillId);
  fail(error, "Logo de la compétence");
  updateTag(TAGS.cv);
}

// ------------------------------------------------------------ Témoignages
export async function saveTestimonial(form: FormData) {
  const { db } = await requireAdmin();
  const id = num(form, "id");
  const rating = Math.min(5, Math.max(1, num(form, "rating") ?? 5));
  const row = {
    author: str(form, "author") ?? "",
    role: str(form, "role"),
    company: str(form, "company"),
    project: str(form, "project"),
    content: str(form, "content") ?? "",
    rating,
    email: str(form, "email"),
    published: bool(form, "published"),
    sort_order: num(form, "sort_order") ?? 0,
  };
  const { error } = id ? await db.from("testimonials").update(row).eq("id", id) : await db.from("testimonials").insert(row);
  fail(error, "Témoignage");
  updateTag(TAGS.testimonials);
}

// ------------------------------------------------------- Formules & tarifs
export async function savePricingPlan(form: FormData) {
  const { db } = await requireAdmin();
  const id = num(form, "id");
  const platform = str(form, "platform");
  const currency = str(form, "currency");
  const price = num(form, "price_from");
  const row = {
    name: str(form, "name") ?? "Formule",
    platform: platform && isPlatform(platform) ? platform : null,
    price_from: price == null ? null : Math.max(0, Math.round(price)),
    currency: currency === "EUR" || currency === "USD" ? currency : "FCFA",
    billing: str(form, "billing") === "monthly" ? "monthly" : "once",
    delivery: str(form, "delivery"),
    description: str(form, "description"),
    features: lines(str(form, "features")),
    highlighted: bool(form, "highlighted"),
    published: bool(form, "published"),
    sort_order: num(form, "sort_order") ?? 0,
  };
  const { error } = id ? await db.from("pricing_plans").update(row).eq("id", id) : await db.from("pricing_plans").insert(row);
  fail(error, "Formule");
  updateTag(TAGS.pricing);
}

export async function deletePricingPlan(form: FormData) {
  const { db } = await requireAdmin();
  const { error } = await db.from("pricing_plans").delete().eq("id", num(form, "id"));
  fail(error, "Suppression de la formule");
  updateTag(TAGS.pricing);
}

export async function deleteTestimonial(form: FormData) {
  const { db } = await requireAdmin();
  const { error } = await db.from("testimonials").delete().eq("id", num(form, "id"));
  fail(error, "Suppression du témoignage");
  updateTag(TAGS.testimonials);
}

// ------------------------------------------------------- Cartes de visite
export async function saveBusinessCard(form: FormData) {
  const { db } = await requireAdmin();
  const id = num(form, "id");
  const featured = bool(form, "featured");
  const row = {
    ...toDesign(Object.fromEntries(form.entries())),
    label: str(form, "label") ?? "Carte de visite",
    published: bool(form, "published"),
    featured,
    sort_order: num(form, "sort_order") ?? 0,
    updated_at: new Date().toISOString(),
  };
  // Une seule carte mise en avant : on libère la place d'abord
  if (featured) {
    const { error } = await db.from("business_cards").update({ featured: false }).eq("featured", true).neq("id", id ?? -1);
    fail(error, "Carte mise en avant");
  }
  const { data, error } = id
    ? await db.from("business_cards").update(row).eq("id", id).select("id").single()
    : await db.from("business_cards").insert(row).select("id").single();
  fail(error, "Carte de visite");
  updateTag(TAGS.cards);
  redirect(`/admin/cartes?carte=${data!.id}&ok=1`);
}

export async function duplicateBusinessCard(form: FormData) {
  const { db } = await requireAdmin();
  const { data: card, error } = await db.from("business_cards").select("*").eq("id", num(form, "id")).single();
  fail(error, "Copie de la carte");
  const { id: _id, created_at: _c, downloads: _d, ...rest } = card as Record<string, unknown>;
  void _id;
  void _c;
  void _d;
  const { data, error: err } = await db
    .from("business_cards")
    .insert({ ...rest, label: `${rest.label} (copie)`, published: false, featured: false, updated_at: new Date().toISOString() })
    .select("id")
    .single();
  fail(err, "Copie de la carte");
  redirect(`/admin/cartes?carte=${data!.id}`);
}

export async function deleteBusinessCard(form: FormData) {
  const { db } = await requireAdmin();
  const { error } = await db.from("business_cards").delete().eq("id", num(form, "id"));
  fail(error, "Suppression de la carte");
  updateTag(TAGS.cards);
  redirect("/admin/cartes");
}
