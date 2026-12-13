import { siGithub } from "simple-icons";
import { type CardDesign, bareUrl, handle } from "./cards-shared";

/* ----------------------------------------------------------------------------
 * Briques communes des cartes de visite (Satori)
 * -------------------------------------------------------------------------- */

export const CARD_W = 1004;
export const CARD_H = 650;
export type Assets = { qr: string | null; photo: string | null; logo: string | null };

/* ------------------------------------------------------------------ Couleurs */

export function rgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const;
}
/** Mélange la couleur avec du blanc (t > 0) ou du noir (t < 0). */
export function shade(hex: string, t: number) {
  const target = t > 0 ? 255 : 0;
  const k = Math.abs(t);
  const [r, g, b] = rgb(hex).map((c) => Math.round(c + (target - c) * k));
  return `rgb(${r}, ${g}, ${b})`;
}
/** Texte lisible sur la couleur : blanc ou presque noir. */
export function onColor(hex: string) {
  const [r, g, b] = rgb(hex);
  return (r * 299 + g * 587 + b * 114) / 1000 > 160 ? "#0f1720" : "#ffffff";
}

/* ------------------------------------------------------------------ Icônes */

export const STROKE: Record<string, string> = {
  phone: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z",
  mail: "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6",
  globe: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20",
  pin: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
};
export const FILLED: Record<string, string> = {
  linkedin:
    "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  github: siGithub.path,
};

export function Icon({ name, color, size = 26 }: { name: string; color: string; size?: number }) {
  const filled = FILLED[name];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
      {filled ? (
        <path d={filled} fill={color} />
      ) : (
        <path d={STROKE[name]} fill="none" stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}

export type Line = { icon: string; text: string };
export function contactLines(c: CardDesign): Line[] {
  return [
    c.phone && { icon: "phone", text: c.phone },
    c.email && { icon: "mail", text: c.email },
    c.website && { icon: "globe", text: bareUrl(c.website) },
    c.location && { icon: "pin", text: c.location },
    c.linkedin && { icon: "linkedin", text: handle(c.linkedin) },
    c.github && { icon: "github", text: handle(c.github) },
  ].filter(Boolean) as Line[];
}

export function Contacts({ c, color, iconColor, size = 25, gap = 14, max = 5 }: { c: CardDesign; color: string; iconColor: string; size?: number; gap?: number; max?: number }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap }}>
      {contactLines(c)
        .slice(0, max)
        .map((l) => (
          <div key={l.icon} style={{ display: "flex", alignItems: "center", gap: 16, fontSize: size, color }}>
            <Icon name={l.icon} color={iconColor} size={size + 2} />
            <span>{l.text}</span>
          </div>
        ))}
    </div>
  );
}

export function Qr({ src, size, pad = 14, radius = 18 }: { src: string; size: number; pad?: number; radius?: number }) {
  return (
    <div style={{ display: "flex", padding: pad, background: "#ffffff", borderRadius: radius }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} width={size} height={size} alt="" />
    </div>
  );
}

export function Photo({ src, size, border }: { src: string; size: number; border: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} width={size} height={size} alt="" style={{ borderRadius: size, border: `6px solid ${border}`, objectFit: "cover" }} />;
}

export const nameSize = (name: string, big = 68) => (name.length > 22 ? big - 16 : name.length > 16 ? big - 8 : big);

