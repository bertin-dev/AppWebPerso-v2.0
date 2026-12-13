import type { NextRequest } from "next/server";
import { adminClientOrNull } from "@/lib/admin";
import { renderCardPng } from "@/lib/card-render";
import { toDesign } from "@/lib/cards";

/** Aperçu en direct pour le formulaire de l'admin : ?face=recto|verso&d=<JSON encodé en base64url>. */
export async function GET(request: NextRequest) {
  if (!(await adminClientOrNull())) return new Response("Accès refusé", { status: 401 });
  const params = request.nextUrl.searchParams;
  let input: Record<string, unknown> = {};
  try {
    input = JSON.parse(Buffer.from(params.get("d") ?? "", "base64url").toString("utf8"));
  } catch {
    return new Response("Données invalides", { status: 400 });
  }
  const png = await renderCardPng(toDesign(input), params.get("face") === "verso" ? "verso" : "recto");
  return new Response(Buffer.from(png), { headers: { "Content-Type": "image/png", "Cache-Control": "private, no-store" } });
}
