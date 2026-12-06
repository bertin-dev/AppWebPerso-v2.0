import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { site } from "./site";

/* ----------------------------------------------------------------------------
 * Désinscription : lien signé (HMAC) → pas besoin de stocker de jeton en base.
 * -------------------------------------------------------------------------- */
export const newsletterSecretConfigured = () => Boolean(process.env.NEWSLETTER_SECRET || process.env.RATE_LIMIT_SALT);

function secret() {
  const s = process.env.NEWSLETTER_SECRET || process.env.RATE_LIMIT_SALT;
  if (!s) throw new Error("NEWSLETTER_SECRET (ou RATE_LIMIT_SALT) manquant");
  return s;
}

export function unsubscribeToken(email: string) {
  return createHmac("sha256", secret()).update(`unsubscribe:${email.toLowerCase()}`).digest("base64url").slice(0, 32);
}

export function verifyUnsubscribe(email: string, token: string) {
  if (!newsletterSecretConfigured()) return false;
  const a = Buffer.from(unsubscribeToken(email));
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function unsubscribeUrl(email: string) {
  const q = new URLSearchParams({ e: email, t: unsubscribeToken(email) });
  return `${site.url}/newsletter/desinscription?${q}`;
}

/* ----------------------------------------------------------------------------
 * Rendu : Markdown simplifié → HTML d'e-mail (styles en ligne).
 * Gère : # titres, **gras**, *italique*, [liens](url), listes « - », paragraphes.
 * -------------------------------------------------------------------------- */
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function inline(s: string) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*(?!\s)(.+?)\*/g, "$1<em>$2</em>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g, (_, label: string, href: string) => {
      const url = href.startsWith("/") ? `${site.url}${href}` : href;
      return `<a href="${url}" style="color:#2487c7">${label}</a>`;
    });
}

export function markdownToEmailHtml(md: string) {
  const blocks = md.replace(/\r\n/g, "\n").trim().split(/\n{2,}/);
  return blocks
    .map((b) => {
      const lines = b.split("\n");
      const h = /^(#{1,3})\s+(.*)$/.exec(b);
      if (h && lines.length === 1) {
        const size = [0, 22, 18, 16][h[1].length];
        return `<h${h[1].length} style="font-size:${size}px;margin:24px 0 8px;color:#192730">${inline(h[2])}</h${h[1].length}>`;
      }
      // Paragraphe éventuellement suivi d'une liste « - » dans le même bloc
      const isItem = (l: string) => /^\s*[-*•]\s+/.test(l);
      const first = lines.findIndex(isItem);
      const text = first === -1 ? lines : lines.slice(0, first);
      const items = first === -1 ? [] : lines.slice(first);
      const p = text.length ? `<p style="margin:0 0 ${items.length ? 6 : 16}px">${text.map(inline).join("<br>")}</p>` : "";
      const ul = items.length
        ? `<ul style="padding-left:20px;margin:0 0 16px">${items.map((l) => `<li style="margin:4px 0">${inline(l.replace(/^\s*[-*•]\s+/, ""))}</li>`).join("")}</ul>`
        : "";
      return p + ul;
    })
    .join("\n");
}

/** Version texte brut (clients mail sans HTML). */
export function markdownToText(md: string) {
  return md
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, l: string, u: string) => `${l} (${u.startsWith("/") ? site.url + u : u})`)
    .replace(/^#{1,3}\s+/gm, "");
}

/** Gabarit d'e-mail aux couleurs du site (bandeau, carte blanche, pied de page). */
export function brandedEmail(subject: string, body: string, footerHtml: string) {
  return `<!doctype html><html lang="fr"><body style="margin:0;background:#f1f4f6">
<div style="max-width:600px;margin:0 auto;padding:24px 16px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:15px;line-height:1.6;color:#1f2a30">
  <div style="background:#192730;border-radius:12px 12px 0 0;padding:20px 24px">
    <a href="${site.url}" style="color:#fff;text-decoration:none;font-weight:700;font-size:18px">${esc(site.name)}</a>
    <span style="color:#8cc8ef;font-family:monospace;font-size:12px;margin-left:8px">bertin.dev</span>
  </div>
  <div style="background:#fff;padding:28px 24px;border-radius:0 0 12px 12px">
    <h1 style="font-size:24px;margin:0 0 20px;color:#192730">${esc(subject)}</h1>
    ${markdownToEmailHtml(body)}
  </div>
  <p style="font-size:12px;color:#5b6770;text-align:center;margin-top:20px">${footerHtml}</p>
</div></body></html>`;
}

const siteLink = () => `<a href="${site.url}" style="color:#5b6770">${esc(site.url.replace(/^https?:\/\//, ""))}</a>`;

export function newsletterEmail(subject: string, body: string, email: string) {
  const unsub = unsubscribeUrl(email);
  const html = brandedEmail(
    subject,
    body,
    `Vous recevez cet e-mail car vous êtes inscrit(e) à la newsletter de ${siteLink()}.<br><a href="${unsub}" style="color:#5b6770">Se désinscrire</a>`,
  );
  const text = `${subject}\n\n${markdownToText(body)}\n\n—\nSe désinscrire : ${unsub}`;
  return { html, text, unsub };
}

/** E-mail transactionnel (accusé de réception…) : même gabarit, sans lien de désinscription. */
export function transactionalEmail(subject: string, body: string) {
  return {
    html: brandedEmail(subject, body, `${esc(site.name)} · ${siteLink()} · ${esc(site.phone)}`),
    text: `${subject}\n\n${markdownToText(body)}\n\n—\n${site.name} · ${site.url}`,
  };
}
