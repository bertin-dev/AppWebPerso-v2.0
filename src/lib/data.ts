import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { publicClient } from "./supabase/public";
import type { Platform } from "./site";
import type {
  AgendaItem,
  Media,
  OngoingProject,
  Post,
  PostCategory,
  Project,
  PublicComment,
  PricingPlan,
  Testimonial,
  QuoteModule,
  QuoteModuleCategory,
  Service,
  Solution,
  SolutionCategory,
} from "./types";

/** Étiquettes de cache invalidées par les actions de /admin. */
export const TAGS = {
  projects: "projects",
  posts: "posts",
  comments: "comments",
  home: "home",
  services: "services",
  cv: "cv",
  testimonials: "testimonials",
  pricing: "pricing",
  cards: "cards",
} as const;

/** Exécute une requête Supabase ; renvoie `fallback` si Supabase n'est pas configuré ou en erreur. */
async function run<T>(
  fallback: T,
  query: (db: NonNullable<ReturnType<typeof publicClient>>) => PromiseLike<{ data: unknown; error: { message: string } | null }>,
): Promise<T> {
  const db = publicClient();
  if (!db) return fallback;
  const { data, error } = await query(db);
  if (error) {
    console.error("[supabase]", error.message);
    return fallback;
  }
  return (data as T) ?? fallback;
}

// ------------------------------------------------------------------ Projets
const PROJECT_FIELDS = "*, project_images(id, project_id, path, alt, sort_order)";

export async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.projects);
  const list = await run<Project[]>([], (db) =>
    db
      .from("projects")
      .select(PROJECT_FIELDS)
      .order("started_on", { ascending: false, nullsFirst: false })
      .order("sort_order"),
  );
  return list.map(sortImages);
}

export async function getProject(slug: string): Promise<Project | null> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.projects);
  const p = await run<Project | null>(null, (db) => db.from("projects").select(PROJECT_FIELDS).eq("slug", slug).maybeSingle());
  return p ? sortImages(p) : null;
}

function sortImages(p: Project): Project {
  return { ...p, project_images: [...(p.project_images ?? [])].sort((a, b) => a.sort_order - b.sort_order) };
}

// --------------------------------------------------------------------- Blog
const POST_LIST_FIELDS = "id, slug, title, excerpt, content, cover_path, keywords, category_id, published_at, created_at, updated_at, post_categories(id, name, slug)";

/** Temps de lecture estimé (≈ 200 mots / minute). */
export function readingMinutes(text: string) {
  return Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 200));
}

export async function getPosts(categorySlug?: string): Promise<Post[]> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.posts);
  const rows = await run<Post[]>([], (db) =>
    db.from("posts").select(POST_LIST_FIELDS).order("published_at", { ascending: false }),
  );
  // le contenu ne sert qu'au calcul du temps de lecture : on ne le renvoie pas
  const posts = rows.map(({ content, ...p }) => ({ ...p, content: "", reading_minutes: readingMinutes(content ?? "") }));
  return categorySlug ? posts.filter((p) => p.post_categories?.slug === categorySlug) : posts;
}

export async function getPost(slug: string): Promise<Post | null> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.posts);
  return run<Post | null>(null, (db) =>
    db.from("posts").select("*, post_categories(id, name, slug)").eq("slug", slug).maybeSingle(),
  );
}

export async function getPostCategories(): Promise<PostCategory[]> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.posts);
  return run<PostCategory[]>([], (db) => db.from("post_categories").select("id, name, slug").order("name"));
}

/** Nombre de commentaires publiés par article (id → total). */
export async function getCommentCounts(): Promise<Record<number, number>> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.comments);
  const rows = await run<{ post_id: number }[]>([], (db) => db.from("public_comments").select("post_id"));
  const counts: Record<number, number> = {};
  for (const r of rows) counts[r.post_id] = (counts[r.post_id] ?? 0) + 1;
  return counts;
}

export async function getComments(postId: number): Promise<PublicComment[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.comments, `comments:${postId}`);
  return run<PublicComment[]>([], (db) =>
    db
      .from("public_comments")
      .select("id, post_id, parent_id, author_name, content, is_admin_reply, created_at")
      .eq("post_id", postId)
      .order("created_at"),
  );
}

// ------------------------------------------------------- Accueil / À propos
export async function getMedia(page: Media["page"]): Promise<Media[]> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.home);
  return run<Media[]>([], (db) => db.from("media").select("*").eq("page", page).order("sort_order"));
}

export async function getAgenda(): Promise<AgendaItem[]> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.home);
  return run<AgendaItem[]>([], (db) => db.from("agenda_items").select("*").order("starts_at", { ascending: false }));
}

export async function getOngoingProjects(): Promise<OngoingProject[]> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.home);
  return run<OngoingProject[]>([], (db) =>
    db.from("ongoing_projects").select("*").order("created_at", { ascending: false }),
  );
}

// --------------------------------------------------------- Services & devis
export async function getServices(): Promise<Service[]> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.services);
  return run<Service[]>([], (db) => db.from("services").select("*").order("sort_order"));
}

export type QuoteCatalog = { category: QuoteModuleCategory; modules: QuoteModule[] }[];

export async function getQuoteCatalog(platform: Platform): Promise<QuoteCatalog> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.services);
  const [categories, modules] = await Promise.all([
    run<QuoteModuleCategory[]>([], (db) => db.from("quote_module_categories").select("id, name, sort_order").order("sort_order")),
    run<(QuoteModule & { quote_module_platforms: { platform: Platform }[] })[]>([], (db) =>
      db
        .from("quote_modules")
        .select("id, category_id, title, description, active, quote_module_platforms!inner(platform)")
        .eq("quote_module_platforms.platform", platform)
        .order("title"),
    ),
  ]);
  return categories
    .map((category) => ({
      category,
      modules: modules
        .filter((m) => m.category_id === category.id)
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        .map(({ quote_module_platforms: _p, ...m }) => m),
    }))
    .filter((g) => g.modules.length > 0);
}

export async function getSolutions(): Promise<{ category: SolutionCategory; solutions: Solution[] }[]> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.services);
  const [categories, solutions] = await Promise.all([
    run<SolutionCategory[]>([], (db) => db.from("solution_categories").select("*").order("sort_order")),
    run<Solution[]>([], (db) => db.from("solutions").select("*").order("sort_order")),
  ]);
  return categories.map((category) => ({
    category,
    solutions: solutions.filter((s) => s.category_id === category.id),
  }));
}

// --------------------------------------------------------------- Témoignages
/** Témoignages publiés (colonnes explicites : l'e-mail n'est pas lisible publiquement). */
export async function getPricingPlans(): Promise<PricingPlan[]> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.pricing);
  return run<PricingPlan[]>([], (db) =>
    db
      .from("pricing_plans")
      .select("id, name, platform, price_from, currency, billing, delivery, description, features, highlighted")
      .order("sort_order"),
  );
}

export async function getTestimonials(): Promise<Testimonial[]> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.testimonials);
  return run<Testimonial[]>([], (db) =>
    db.from("testimonials").select("id, author, role, company, project, content, rating, created_at").order("sort_order").order("created_at", { ascending: false }),
  );
}
