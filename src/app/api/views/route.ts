import { publicClient } from "@/lib/supabase/public";

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|lighthouse|headless/i;

/** Compte une lecture d'article (appelé une fois par session depuis la page). */
export async function POST(req: Request) {
  if (BOT.test(req.headers.get("user-agent") ?? "")) return new Response(null, { status: 204 });
  const { slug } = (await req.json().catch(() => ({}))) as { slug?: unknown };
  if (typeof slug !== "string" || !/^[a-z0-9-]{1,200}$/.test(slug)) return new Response(null, { status: 400 });
  const db = publicClient();
  const { error } = (await db?.rpc("increment_post_view", { post_slug: slug })) ?? {};
  if (error) console.error("[views]", error.message);
  return new Response(null, { status: 204 });
}
