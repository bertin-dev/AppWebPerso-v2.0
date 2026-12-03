import { requireAdmin } from "@/lib/admin";

export async function GET() {
  const { db } = await requireAdmin();
  const { data, error } = await db.from("newsletter_subscribers").select("email, created_at").order("created_at");
  if (error) return new Response("Erreur de lecture", { status: 500 });
  const csv = ["email,inscrit_le", ...(data ?? []).map((r) => `"${String(r.email).replaceAll('"', '""')}",${r.created_at}`)].join("\r\n");
  return new Response(`﻿${csv}\r\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="newsletter.csv"',
      "Cache-Control": "no-store",
    },
  });
}
