import { site } from "./site";

/* ----------------------------------------------------------------------------
 * Cartes de visite : modèles, fichiers, vCard (utilisable côté client)
 * -------------------------------------------------------------------------- */

export const CARD_TEMPLATES = {
  prestige: { label: "Prestige", description: "Noir et or, logo, expertises au verso.", accent: "#d4a437", rich: true },
  corporate: { label: "Corporate", description: "Blanc et bleu roi, vagues, compétences clés.", accent: "#1d3fb8", rich: true },
  tech: { label: "Tech", description: "Bleu nuit, circuits, logos des technologies.", accent: "#1ec8ff", rich: true },
  violet: { label: "Violet", description: "Blanc et violet, photo ronde, expertises.", accent: "#5b2bd6", rich: true },
  nuit: { label: "Nuit", description: "Fond sombre dégradé, aux couleurs du site.", accent: "#2487c7", rich: false },
  eclat: { label: "Éclat", description: "Fond blanc, panneau de couleur à droite.", accent: "#2487c7", rich: false },
  minimal: { label: "Minimal", description: "Crème, centré, typographie espacée.", accent: "#2487c7", rich: false },
  bande: { label: "Bande", description: "Bande verticale de couleur avec initiales.", accent: "#2487c7", rich: false },
  portrait: { label: "Portrait", description: "Photo pleine hauteur, fond sombre.", accent: "#2487c7", rich: false },
} as const;
export type CardTemplate = keyof typeof CARD_TEMPLATES;
export const isCardTemplate = (v: unknown): v is CardTemplate => typeof v === "string" && v in CARD_TEMPLATES;

export const QR_TARGETS = {
  carte: "Page de la carte (téléchargements)",
  site: "Site web",
  vcard: "Fiche contact (ajout direct au répertoire)",
} as const;
export type QrTarget = keyof typeof QR_TARGETS;

/** Champs dessinés sur la carte (ce que l'aperçu de l'admin envoie). */
export type CardDesign = {
  template: CardTemplate;
  full_name: string;
  job_title: string | null;
  tagline: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  location: string | null;
  linkedin: string | null;
  github: string | null;
  accent: string;
  show_photo: boolean;
  photo_url: string | null;
  show_qr: boolean;
  qr_target: QrTarget;
  /* Modèles « riches » (Prestige, Corporate, Tech, Violet) */
  job_subtitle: string | null; // 2e ligne du titre : « Web & Mobile »
  motto: string | null; // slogan du recto : « Innover • Développer • Accompagner »
  experience_badge: string | null; // « 10 ans d'expérience »
  expertise_title: string | null; // « Mes expertises »
  expertises: string[];
  tech_stack: string[]; // logos affichés (modèle Tech) : Flutter, .NET, PHP, DevOps…
  logo_url: string | null; // vide = monogramme dessiné
  phone_whatsapp: boolean; // icône WhatsApp à côté du numéro
};

export type BusinessCard = CardDesign & {
  id: number;
  label: string;
  published: boolean;
  featured: boolean;
  downloads: number;
  sort_order: number;
  updated_at: string;
};

export const CARD_FILES = {
  "recto.png": { type: "image/png", label: "Recto (PNG)" },
  "verso.png": { type: "image/png", label: "Verso (PNG)" },
  "carte.pdf": { type: "application/pdf", label: "PDF recto-verso" },
  "planche-a4.pdf": { type: "application/pdf", label: "Planche A4 (10 cartes)" },
  "contact.vcf": { type: "text/vcard", label: "Fiche contact (vCard)" },
} as const;
export type CardFile = keyof typeof CARD_FILES;
export const isCardFile = (v: string): v is CardFile => v in CARD_FILES;

/** Adresse d'un fichier de la carte ; `v` change à chaque modification (pas de vieille image en cache). */
export const cardFileUrl = (card: Pick<BusinessCard, "id" | "updated_at">, file: CardFile, download = false) =>
  `/carte/${card.id}/${file}?v=${encodeURIComponent(card.updated_at)}${download ? "&dl=1" : ""}`;

/* ----------------------------------------------------------------------------
 * Liens et vCard
 * -------------------------------------------------------------------------- */

export const withHttps = (u: string) => (/^https?:\/\//i.test(u) ? u : `https://${u}`);
export const bareUrl = (u: string) => u.replace(/^https?:\/\//i, "").replace(/\/$/, "");
export const linkedinUrl = (v: string) => (/linkedin\.com/i.test(v) ? withHttps(v) : `https://www.linkedin.com/in/${v.replace(/^@/, "")}`);
export const githubUrl = (v: string) => (/github\.com/i.test(v) ? withHttps(v) : `https://github.com/${v.replace(/^@/, "")}`);
export const handle = (v: string) => v.replace(/^https?:\/\/(www\.)?(linkedin\.com\/in|github\.com)\//i, "").replace(/\/$/, "");

/** Initiales : « Bertin Mounok » → « BM ». */
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0]!.toUpperCase())
    .slice(0, 2)
    .join("");

const esc = (v: string) => v.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");

/** Fiche contact vCard 3.0 (lue par iPhone, Android, Outlook, Gmail). */
export function vcard(card: CardDesign, photo?: { base64: string; type: "PNG" | "JPEG" }): string {
  const parts = card.full_name.trim().split(/\s+/);
  const last = parts.length > 1 ? parts.at(-1)! : "";
  const first = parts.length > 1 ? parts.slice(0, -1).join(" ") : parts[0] ?? "";
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${esc(last)};${esc(first)};;;`,
    `FN:${esc(card.full_name)}`,
    card.job_title && `TITLE:${esc([card.job_title, card.job_subtitle].filter(Boolean).join(" "))}`,
    card.phone && `TEL;TYPE=CELL,VOICE:${card.phone.replace(/[^\d+]/g, "")}`,
    card.email && `EMAIL;TYPE=INTERNET,PREF:${card.email}`,
    card.website && `URL:${withHttps(card.website)}`,
    card.location && `ADR;TYPE=WORK:;;;${esc(card.location)};;;`,
    card.linkedin && `X-SOCIALPROFILE;TYPE=linkedin:${linkedinUrl(card.linkedin)}`,
    card.github && `X-SOCIALPROFILE;TYPE=github:${githubUrl(card.github)}`,
    card.tagline && `NOTE:${esc(card.tagline)}`,
    photo && `PHOTO;ENCODING=b;TYPE=${photo.type}:${photo.base64}`,
    `SOURCE:${site.url}/carte`,
    "END:VCARD",
  ].filter(Boolean) as string[];
  return lines.join("\r\n") + "\r\n";
}

/** Ce que contient le QR code. */
export function qrPayload(card: CardDesign & { id?: number }): string {
  if (card.qr_target === "vcard") return vcard(card);
  if (card.qr_target === "site" && card.website) return withHttps(card.website);
  return `${site.url}/carte${card.id ? `#carte-${card.id}` : ""}`;
}

/** Valide les champs envoyés par le formulaire ou l'aperçu de l'admin. */
export function toDesign(input: Record<string, unknown>): CardDesign {
  const s = (k: string, max = 120) => {
    const v = input[k];
    return typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;
  };
  const b = (k: string) => input[k] === true || input[k] === "on" || input[k] === "true";
  /** Liste : tableau (aperçu) ou texte à découper (formulaire). */
  const list = (k: string, sep: RegExp, max: number, len: number) => {
    const v = input[k];
    const items = Array.isArray(v) ? v : typeof v === "string" ? v.split(sep) : [];
    return items
      .map((x) => String(x).trim().slice(0, len))
      .filter(Boolean)
      .slice(0, max);
  };
  const accent = s("accent", 7);
  const qr = s("qr_target");
  return {
    template: isCardTemplate(input.template) ? input.template : "prestige",
    full_name: s("full_name", 60) ?? site.name,
    job_title: s("job_title", 60),
    tagline: s("tagline", 140),
    phone: s("phone", 30),
    email: s("email", 80),
    website: s("website", 80),
    location: s("location", 60),
    linkedin: s("linkedin", 100),
    github: s("github", 100),
    accent: accent && /^#[0-9a-f]{6}$/i.test(accent) ? accent : isCardTemplate(input.template) ? CARD_TEMPLATES[input.template].accent : "#2487c7",
    show_photo: b("show_photo"),
    photo_url: (() => {
      const u = s("photo_url", 500);
      return u && /^https:\/\//i.test(u) ? u : null;
    })(),
    show_qr: b("show_qr"),
    qr_target: qr === "site" || qr === "vcard" ? qr : "carte",
    job_subtitle: s("job_subtitle", 60),
    motto: s("motto", 90),
    experience_badge: s("experience_badge", 40),
    expertise_title: s("expertise_title", 40),
    expertises: list("expertises", /\r?\n/, 8, 40),
    tech_stack: list("tech_stack", /[,\n]/, 7, 20),
    logo_url: (() => {
      const u = s("logo_url", 500);
      return u && /^https:\/\//i.test(u) ? u : null;
    })(),
    phone_whatsapp: b("phone_whatsapp"),
  };
}
