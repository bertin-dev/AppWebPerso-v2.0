import { publicClient } from "@/lib/supabase/public";

/**
 * Appelée deux fois par semaine (lundi et jeudi) par le Cron Job Vercel (vercel.json) pour que le projet
 * Supabase gratuit ne soit pas mis en pause après 7 jours sans activité.
 * Protégée par CRON_SECRET : Vercel envoie « Authorization: Bearer <CRON_SECRET> ».
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Non autorisé", { status: 401 });
  }

  const db = publicClient();
  if (!db) return Response.json({ ok: false, error: "Supabase non configuré" }, { status: 500 });

  // vraie requête SQL (non mise en cache) sur une petite table
  const { error, count } = await db.from("post_categories").select("id", { count: "exact", head: true });
  if (error) return Response.json({ ok: false, error: error.message }, { status: 500 });

  return Response.json({ ok: true, categories: count, at: new Date().toISOString() }, { headers: { "Cache-Control": "no-store" } });
}
