import "server-only";
import { redirect } from "next/navigation";
import { sessionClient } from "./supabase/server";

/**
 * Vérifie que l'utilisateur connecté est administrateur (table admin_users).
 * À appeler en tête de CHAQUE page et action serveur de /admin : une action
 * serveur est un point d'entrée public, le proxy ne suffit pas.
 */
export async function requireAdmin() {
  const db = await sessionClient();
  const { data: claims } = await db.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect("/admin/login");
  const { data: isAdmin, error } = await db.rpc("is_admin");
  if (error || !isAdmin) redirect("/admin/login?erreur=acces");
  return { db, userId, email: (claims?.claims?.email as string | undefined) ?? null };
}

/** Comme requireAdmin, sans redirection : renvoie le client si l'utilisateur est admin, sinon null (routes d'API). */
export async function adminClientOrNull() {
  const db = await sessionClient();
  const { data: claims } = await db.auth.getClaims();
  if (!claims?.claims?.sub) return null;
  const { data: isAdmin, error } = await db.rpc("is_admin");
  return error || !isAdmin ? null : db;
}

/** Lit un champ texte d'un FormData ; chaîne vide → null. */
export function str(form: FormData, key: string): string | null {
  const v = form.get(key);
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t === "" ? null : t;
}

export function num(form: FormData, key: string): number | null {
  const v = str(form, key);
  if (v == null) return null;
  const n = Number(v.replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

export function bool(form: FormData, key: string): boolean {
  return form.get(key) === "on" || form.get(key) === "true";
}

export function slugify(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function lines(v: string | null): string[] {
  return (v ?? "")
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
}
