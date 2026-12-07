import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { Resend } from "resend";
import { HONEYPOT } from "./form-state";
import { newsletterEmail, newsletterSecretConfigured, transactionalEmail } from "./newsletter";
import { serviceClient } from "./supabase/service";

export type { FormState } from "./form-state";

export function isBot(form: FormData): boolean {
  if (String(form.get(HONEYPOT) ?? "") !== "") return true;
  // formulaire soumis en moins de 2 s après affichage : robot probable
  const startedAt = Number(form.get("_t"));
  return Number.isFinite(startedAt) && startedAt > 0 && Date.now() - startedAt < 2000;
}

/**
 * Limiteur par IP (hachée) et par action, stocké dans Supabase.
 * Vercel fournit l'IP réelle dans x-forwarded-for (premier élément), non falsifiable chez Vercel.
 */
export async function rateLimited(action: string, max: number, windowMinutes: number): Promise<boolean> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const key = createHash("sha256")
    .update(`${process.env.RATE_LIMIT_SALT ?? ""}:${action}:${ip}`)
    .digest("hex");
  const db = serviceClient();
  const since = new Date(Date.now() - windowMinutes * 60_000).toISOString();
  const { count } = await db
    .from("rate_limits")
    .select("key", { count: "exact", head: true })
    .eq("key", key)
    .gte("created_at", since);
  if ((count ?? 0) >= max) return true;
  await db.from("rate_limits").insert({ key });
  // ménage opportuniste des entrées de plus d'un jour
  if (Math.random() < 0.05) {
    await db.from("rate_limits").delete().lt("created_at", new Date(Date.now() - 86_400_000).toISOString());
  }
  return false;
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Notifie le propriétaire du site. Sans RESEND_API_KEY, ne fait rien (le message reste dans /admin). */
export async function notifyOwner(subject: string, fields: Record<string, string | null | undefined>, replyTo?: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.MAIL_FROM;
  if (!apiKey || !to || !from) return;
  const rows = Object.entries(fields)
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 12px;font-weight:600;vertical-align:top">${escapeHtml(k)}</td><td style="padding:6px 12px;white-space:pre-wrap">${escapeHtml(v!)}</td></tr>`,
    )
    .join("");
  try {
    await new Resend(apiKey).emails.send({
      from,
      to,
      subject,
      replyTo,
      html: `<table style="font-family:system-ui,sans-serif;font-size:14px;border-collapse:collapse">${rows}</table>`,
      text: Object.entries(fields)
        .filter(([, v]) => v)
        .map(([k, v]) => `${k} : ${v}`)
        .join("\n"),
    });
  } catch (e) {
    console.error("[mail]", e);
  }
}

/**
 * Envoie un e-mail au visiteur (accusé de réception, bienvenue). Sans Resend configuré, ne fait rien.
 * Volontairement, on ne recopie jamais le texte libre saisi par le visiteur : le formulaire ne doit
 * pas pouvoir servir à envoyer du contenu arbitraire à une adresse tierce.
 */
export async function sendVisitorMail(to: string, subject: string, body: string, kind: "transactional" | "newsletter" = "transactional") {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  if (!apiKey || !from) return;
  if (kind === "newsletter" && !newsletterSecretConfigured()) return;
  try {
    const mail = kind === "newsletter" ? newsletterEmail(subject, body, to) : transactionalEmail(subject, body);
    await new Resend(apiKey).emails.send({
      from,
      to,
      subject,
      html: mail.html,
      text: mail.text,
      replyTo: process.env.CONTACT_TO_EMAIL || undefined,
      headers: "unsub" in mail ? { "List-Unsubscribe": `<${mail.unsub}>` } : undefined,
    });
  } catch (e) {
    console.error("[mail:visitor]", e);
  }
}

/** Transforme les erreurs zod en { champ: message }. */
export function fieldErrors(issues: { path: PropertyKey[]; message: string }[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of issues) {
    const k = String(i.path[0] ?? "form");
    out[k] ??= i.message;
  }
  return out;
}
