import { cacheLife, cacheTag } from "next/cache";
import type { BusinessCard } from "./cards-shared";
import { TAGS } from "./data";
import { publicClient } from "./supabase/public";

export * from "./cards-shared";

const COLUMNS =
  "id, label, template, full_name, job_title, tagline, phone, email, website, location, linkedin, github, accent, show_photo, photo_url, show_qr, qr_target, job_subtitle, motto, experience_badge, expertise_title, expertises, tech_stack, logo_url, phone_whatsapp, published, featured, downloads, sort_order, updated_at";

/** Cartes publiées, la carte mise en avant d'abord. */
export async function getPublishedCards(): Promise<BusinessCard[]> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.cards);
  const db = publicClient();
  if (!db) return [];
  const { data, error } = await db.from("business_cards").select(COLUMNS).eq("published", true).order("featured", { ascending: false }).order("sort_order");
  if (error) return []; // migration pas encore appliquée
  return (data ?? []) as BusinessCard[];
}

export async function getFeaturedCard(): Promise<BusinessCard | null> {
  return (await getPublishedCards())[0] ?? null;
}

export { COLUMNS as CARD_COLUMNS };
