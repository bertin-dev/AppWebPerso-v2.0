import { cacheLife, cacheTag } from "next/cache";
import { after, type NextRequest } from "next/server";
import { adminClientOrNull } from "@/lib/admin";
import { renderCardPdf, renderCardPng, vcardPhoto } from "@/lib/card-render";
import { type BusinessCard, CARD_COLUMNS, CARD_FILES, type CardFile, getPublishedCards, isCardFile, vcard } from "@/lib/cards";
import { TAGS } from "@/lib/data";
import { toSlug } from "@/lib/slug";
import { publicClient } from "@/lib/supabase/public";

/** Fichier généré, mis en cache tant que la carte ne change pas (updated_at fait partie de la clé). */
async function render(card: BusinessCard, file: CardFile): Promise<Uint8Array> {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.cards);
  switch (file) {
    case "recto.png":
      return renderCardPng(card, "recto");
    case "verso.png":
      return renderCardPng(card, "verso");
    case "carte.pdf":
      return renderCardPdf(card, "card", `Carte de visite — ${card.full_name}`);
    case "planche-a4.pdf":
      return renderCardPdf(card, "sheet", `Planche de cartes de visite — ${card.full_name}`);
    case "contact.vcf":
      return new TextEncoder().encode(vcard(card, await vcardPhoto(card)));
  }
}

/** Carte publiée, ou brouillon si c'est l'administrateur qui la demande (aperçus de l'admin). */
async function findCard(id: number): Promise<BusinessCard | null> {
  const published = (await getPublishedCards()).find((c) => c.id === id);
  if (published) return published;
  const db = await adminClientOrNull();
  if (!db) return null;
  const { data } = await db.from("business_cards").select(CARD_COLUMNS).eq("id", id).maybeSingle();
  return (data as BusinessCard | null) ?? null;
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string; file: string }> }) {
  const { id, file } = await params;
  const cardId = Number(id);
  if (!isCardFile(file) || !Number.isInteger(cardId)) return new Response("Introuvable", { status: 404 });
  const card = await findCard(cardId);
  if (!card) return new Response("Introuvable", { status: 404 });

  const body = await render(card, file);
  const download = request.nextUrl.searchParams.has("dl");
  if (download && card.published) {
    after(async () => {
      await publicClient()?.rpc("increment_card_download", { card_id: card.id });
    });
  }

  const name = `carte-de-visite-${toSlug(card.full_name)}-${file}`;
  return new Response(Buffer.from(body), {
    headers: {
      "Content-Type": `${CARD_FILES[file].type}${file.endsWith(".vcf") ? "; charset=utf-8" : ""}`,
      "Content-Disposition": `${download || file.endsWith(".vcf") ? "attachment" : "inline"}; filename="${name}"`,
      // L'adresse contient ?v=<date de modification> : une nouvelle version change d'adresse
      "Cache-Control": card.published ? "public, max-age=86400, s-maxage=31536000" : "private, no-store",
    },
  });
}
