import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { Document, Image, Page, View, renderToBuffer } from "@react-pdf/renderer";
import { ImageResponse } from "next/og";
import QRCode from "qrcode";
import { createElement } from "react";
import { type Assets, CARD_H, CARD_W, Contacts, Photo, Qr, contactLines, nameSize, onColor, shade } from "./card-parts";
import { RichRecto, RichVerso, isRich } from "./card-rich";
import { type CardDesign, bareUrl, initials, qrPayload } from "./cards";
import { Icon } from "./card-parts";

/** Montserrat (OFL), embarquée : Satori n'a pas de vraie graisse « bold » sans police. */
type CardFont = { name: string; data: ArrayBuffer; weight: 400 | 600 | 700 | 800; style: "normal" | "italic" };
const font = (buf: Buffer, weight: CardFont["weight"], style: CardFont["style"] = "normal"): CardFont => ({
  name: "Montserrat",
  data: buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer,
  weight,
  style,
});
let fontsCache: Promise<CardFont[]> | null = null;
// Un appel littéral par fichier : le traçage de Vercel n'embarque que ces polices
const fonts = () =>
  (fontsCache ??= Promise.all([
    readFile(new URL("./fonts/montserrat-400-normal.woff", import.meta.url)).then((b) => font(b, 400)),
    readFile(new URL("./fonts/montserrat-400-italic.woff", import.meta.url)).then((b) => font(b, 400, "italic")),
    readFile(new URL("./fonts/montserrat-600-normal.woff", import.meta.url)).then((b) => font(b, 600)),
    readFile(new URL("./fonts/montserrat-600-italic.woff", import.meta.url)).then((b) => font(b, 600, "italic")),
    readFile(new URL("./fonts/montserrat-700-normal.woff", import.meta.url)).then((b) => font(b, 700)),
    readFile(new URL("./fonts/montserrat-800-normal.woff", import.meta.url)).then((b) => font(b, 800)),
  ]));
import { getMedia } from "./data";
import { mediaUrl } from "./supabase/env";

/* ----------------------------------------------------------------------------
 * Rendu des cartes de visite (Satori → PNG, react-pdf → PDF)
 * Format européen 85 × 55 mm, dessiné à 300 dpi : 1004 × 650 px.
 * -------------------------------------------------------------------------- */

const MM = 72 / 25.4; // points PDF par millimètre
const PDF_W = 85 * MM;
const PDF_H = 55 * MM;

export type Face = "recto" | "verso";
export { CARD_H, CARD_W };

/* ------------------------------------------------------------------ Modèles */

const base = { width: "100%", height: "100%", display: "flex", fontFamily: "Montserrat" } as const;

function Recto({ c, a }: { c: CardDesign; a: Assets }) {
  const accent = c.accent;
  if (isRich(c.template)) return <RichRecto c={{ ...c, template: c.template }} a={a} />;
  switch (c.template) {
    case "eclat":
      return (
        <div style={{ ...base, background: "#ffffff" }}>
          <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "64px 56px 56px 72px" }}>
            <div style={{ display: "flex", fontSize: nameSize(c.full_name, 64), fontWeight: 700, color: "#0f1720", lineHeight: 1.05 }}>{c.full_name}</div>
            {c.job_title && <div style={{ display: "flex", marginTop: 14, fontSize: 30, color: accent, fontWeight: 600 }}>{c.job_title}</div>}
            <div style={{ display: "flex", marginTop: 22, width: 70, height: 6, borderRadius: 3, background: accent }} />
            <div style={{ display: "flex", marginTop: "auto" }}>
              <Contacts c={c} color="#334155" iconColor={accent} size={24} gap={12} max={4} />
            </div>
          </div>
          <div
            style={{
              display: "flex",
              width: 330,
              alignItems: "center",
              justifyContent: "center",
              background: `linear-gradient(160deg, ${shade(accent, 0.15)} 0%, ${accent} 55%, ${shade(accent, -0.35)} 100%)`,
              borderTopLeftRadius: 120,
            }}
          >
            {c.show_photo && a.photo ? (
              <Photo src={a.photo} size={220} border="#ffffff" />
            ) : c.show_qr && a.qr ? (
              <Qr src={a.qr} size={190} />
            ) : (
              <div style={{ display: "flex", fontSize: 120, fontWeight: 700, color: onColor(accent) }}>{initials(c.full_name)}</div>
            )}
          </div>
        </div>
      );

    case "minimal":
      return (
        <div style={{ ...base, flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#f6f3ec", padding: 56, color: "#1c1917" }}>
          <div style={{ display: "flex", fontSize: nameSize(c.full_name, 60), letterSpacing: 6, textTransform: "uppercase", fontWeight: 300 }}>{c.full_name}</div>
          <div style={{ display: "flex", margin: "26px 0", width: 90, height: 3, background: accent }} />
          {c.job_title && <div style={{ display: "flex", fontSize: 24, letterSpacing: 8, textTransform: "uppercase", color: "#57534e" }}>{c.job_title}</div>}
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "10px 34px", marginTop: 64, fontSize: 23, color: "#44403c" }}>
            {contactLines(c)
              .slice(0, 4)
              .map((l) => (
                <div key={l.icon} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Icon name={l.icon} color={accent} size={22} />
                  {l.text}
                </div>
              ))}
          </div>
        </div>
      );

    case "bande":
      return (
        <div style={{ ...base, background: "#ffffff" }}>
          <div style={{ display: "flex", width: 150, alignItems: "flex-end", justifyContent: "center", paddingBottom: 48, background: accent }}>
            <div style={{ display: "flex", fontSize: 64, fontWeight: 700, color: onColor(accent), letterSpacing: 2 }}>{initials(c.full_name)}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "64px 64px 56px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", fontSize: nameSize(c.full_name, 62), fontWeight: 700, color: "#0f1720" }}>{c.full_name}</div>
                {c.job_title && <div style={{ display: "flex", marginTop: 10, fontSize: 28, color: shade(accent, -0.2) }}>{c.job_title}</div>}
              </div>
              {c.show_photo && a.photo && <Photo src={a.photo} size={130} border={accent} />}
            </div>
            <div style={{ display: "flex", marginTop: "auto", alignItems: "flex-end", justifyContent: "space-between" }}>
              <Contacts c={c} color="#334155" iconColor={accent} size={24} gap={12} max={4} />
              {c.show_qr && a.qr && !c.show_photo && <Qr src={a.qr} size={130} pad={0} radius={0} />}
            </div>
          </div>
        </div>
      );

    case "portrait":
      return (
        <div style={{ ...base, background: "#121a20" }}>
          {a.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={a.photo} width={380} height={CARD_H} alt="" style={{ objectFit: "cover" }} />
          ) : (
            <div style={{ display: "flex", width: 380, background: accent }} />
          )}
          <div style={{ display: "flex", width: 8, background: accent }} />
          <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "60px 52px 52px", color: "#e8eef2" }}>
            <div style={{ display: "flex", fontSize: nameSize(c.full_name, 58), fontWeight: 700, color: "#ffffff", lineHeight: 1.05 }}>{c.full_name}</div>
            {c.job_title && <div style={{ display: "flex", marginTop: 12, fontSize: 27, color: shade(accent, 0.45) }}>{c.job_title}</div>}
            <div style={{ display: "flex", marginTop: "auto" }}>
              <Contacts c={c} color="#c9d6df" iconColor={shade(accent, 0.3)} size={23} gap={12} max={5} />
            </div>
          </div>
        </div>
      );

    default: // nuit
      return (
        <div
          style={{
            ...base,
            padding: "64px 68px 58px",
            color: "#e8eef2",
            background: `radial-gradient(circle at 88% 12%, ${shade(accent, -0.25)} 0%, #192730 46%, #10171c 100%)`,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ display: "flex", fontSize: nameSize(c.full_name), fontWeight: 700, color: "#ffffff", lineHeight: 1.05 }}>{c.full_name}</div>
            {c.job_title && <div style={{ display: "flex", marginTop: 14, fontSize: 30, color: shade(accent, 0.45) }}>{c.job_title}</div>}
            <div style={{ display: "flex", marginTop: 22, width: 84, height: 6, borderRadius: 3, background: `linear-gradient(90deg, ${accent}, ${shade(accent, 0.45)})` }} />
            <div style={{ display: "flex", marginTop: "auto" }}>
              <Contacts c={c} color="#c9d6df" iconColor={shade(accent, 0.35)} size={24} gap={13} max={4} />
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", justifyContent: "space-between" }}>
            {c.show_photo && a.photo ? (
              <Photo src={a.photo} size={190} border={accent} />
            ) : (
              <div
                style={{
                  display: "flex",
                  width: 120,
                  height: 120,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 28,
                  border: `3px solid ${accent}`,
                  fontSize: 50,
                  fontWeight: 700,
                  color: shade(accent, 0.45),
                }}
              >
                {initials(c.full_name)}
              </div>
            )}
            {c.show_qr && a.qr && <Qr src={a.qr} size={150} pad={10} radius={14} />}
          </div>
        </div>
      );
  }
}

function Verso({ c, a }: { c: CardDesign; a: Assets }) {
  const accent = c.accent;
  if (isRich(c.template)) return <RichVerso c={{ ...c, template: c.template }} a={a} />;
  const bg =
    c.template === "minimal"
      ? "#f6f3ec"
      : c.template === "eclat" || c.template === "bande"
        ? `linear-gradient(150deg, ${shade(accent, 0.1)} 0%, ${accent} 50%, ${shade(accent, -0.4)} 100%)`
        : `radial-gradient(circle at 20% 15%, ${shade(accent, -0.2)} 0%, #192730 50%, #10171c 100%)`;
  const ink = c.template === "minimal" ? "#1c1917" : c.template === "eclat" || c.template === "bande" ? onColor(accent) : "#ffffff";
  const soft = c.template === "minimal" ? "#57534e" : c.template === "eclat" || c.template === "bande" ? ink : "#c9d6df";

  return (
    <div style={{ ...base, alignItems: "center", padding: "56px 72px", background: bg, color: ink }}>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center" }}>
        <div
          style={{
            display: "flex",
            width: 120,
            height: 120,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: c.template === "minimal" ? 120 : 30,
            border: `4px solid ${c.template === "minimal" ? accent : ink}`,
            fontSize: 52,
            fontWeight: 700,
            color: c.template === "minimal" ? accent : ink,
          }}
        >
          {initials(c.full_name)}
        </div>
        <div style={{ display: "flex", marginTop: 34, fontSize: 40, fontWeight: 700 }}>{c.full_name}</div>
        {c.tagline && <div style={{ display: "flex", marginTop: 14, maxWidth: 560, fontSize: 27, lineHeight: 1.35, color: soft, opacity: 0.92 }}>{c.tagline}</div>}
        {c.website && <div style={{ display: "flex", marginTop: 26, fontSize: 25, color: c.template === "minimal" ? accent : soft }}>{bareUrl(c.website)}</div>}
      </div>
      {c.show_qr && a.qr && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <Qr src={a.qr} size={230} />
          <div style={{ display: "flex", fontSize: 20, color: soft }}>{c.qr_target === "vcard" ? "Scannez pour m'ajouter" : "Scannez-moi"}</div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ Rendus */

type PhotoData = { base64: string; type: "PNG" | "JPEG" };

async function fetchImage(url: string): Promise<PhotoData | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !/image\/(png|jpe?g)/.test(type)) return null; // Satori ne lit ni le WebP ni le SVG
    return { base64: Buffer.from(await res.arrayBuffer()).toString("base64"), type: type.includes("png") ? "PNG" : "JPEG" };
  } catch {
    return null;
  }
}

/** Photo : adresse saisie dans l'admin, sinon portrait de la page À propos, sinon logo du site. */
async function photoData(c: CardDesign): Promise<PhotoData> {
  if (c.photo_url) {
    const custom = await fetchImage(c.photo_url);
    if (custom) return custom;
  }
  const portrait = (await getMedia("about")).find((m) => m.placement === "top");
  const url = mediaUrl(portrait?.path);
  const fromSite = url ? await fetchImage(url) : null;
  if (fromSite) return fromSite;
  const logo = await readFile(path.join(process.cwd(), "public/img/bertin-mounok.png"));
  return { base64: logo.toString("base64"), type: "PNG" };
}

async function assets(c: CardDesign & { id?: number }): Promise<Assets> {
  const needsPhoto = c.show_photo || c.template === "portrait" || c.template === "violet";
  const [qr, photo, logo] = await Promise.all([
    c.show_qr ? QRCode.toDataURL(qrPayload(c), { margin: 0, width: 460, errorCorrectionLevel: c.qr_target === "vcard" ? "L" : "M", color: { dark: "#0f1720", light: "#ffffff" } }) : null,
    needsPhoto ? photoData(c).then((p) => `data:image/${p.type.toLowerCase()};base64,${p.base64}`) : null,
    c.logo_url ? fetchImage(c.logo_url).then((p) => (p ? `data:image/${p.type.toLowerCase()};base64,${p.base64}` : null)) : null,
  ]);
  return { qr, photo, logo };
}

/** PNG d'une face, 1004 × 650 px (300 dpi). */
export async function renderCardPng(c: CardDesign & { id?: number }, face: Face): Promise<Uint8Array> {
  const a = await assets(c);
  const res = new ImageResponse(face === "recto" ? <Recto c={c} a={a} /> : <Verso c={c} a={a} />, { width: CARD_W, height: CARD_H, fonts: await fonts() });
  return new Uint8Array(await res.arrayBuffer());
}

/** PDF : une page par face (85 × 55 mm), ou planche A4 de 10 cartes avec traits de coupe. */
export async function renderCardPdf(c: CardDesign & { id?: number }, layout: "card" | "sheet", title: string): Promise<Uint8Array> {
  const [recto, verso] = await Promise.all([renderCardPng(c, "recto"), renderCardPng(c, "verso")]);
  const img = (png: Uint8Array) => ({ data: Buffer.from(png), format: "png" as const });

  let doc;
  if (layout === "card") {
    doc = createElement(
      Document,
      { title, author: c.full_name, creator: "bertin.dev" },
      ...[recto, verso].map((png, i) => createElement(Page, { key: i, size: { width: PDF_W, height: PDF_H } }, createElement(Image, { src: img(png), style: { width: PDF_W, height: PDF_H } }))),
    );
  } else {
    const A4 = { width: 210 * MM, height: 297 * MM };
    const cols = 2;
    const rows = 5;
    const left = (A4.width - cols * PDF_W) / 2;
    const top = (A4.height - rows * PDF_H) / 2;
    const mark = 4 * MM; // longueur des traits de coupe
    const gapMark = 1.5 * MM;
    const marks = [
      // verticaux (bords des colonnes), en haut et en bas
      ...Array.from({ length: cols + 1 }, (_, i) => left + i * PDF_W).flatMap((x) => [
        { left: x, top: top - gapMark - mark, width: 0.4, height: mark },
        { left: x, top: top + rows * PDF_H + gapMark, width: 0.4, height: mark },
      ]),
      // horizontaux (bords des lignes), à gauche et à droite
      ...Array.from({ length: rows + 1 }, (_, i) => top + i * PDF_H).flatMap((y) => [
        { left: left - gapMark - mark, top: y, width: mark, height: 0.4 },
        { left: left + cols * PDF_W + gapMark, top: y, width: mark, height: 0.4 },
      ]),
    ];
    const sheet = (png: Uint8Array, key: string) =>
      createElement(
        Page,
        { key, size: A4 },
        ...Array.from({ length: cols * rows }, (_, i) =>
          createElement(Image, {
            key: i,
            src: img(png),
            style: { position: "absolute", left: left + (i % cols) * PDF_W, top: top + Math.floor(i / cols) * PDF_H, width: PDF_W, height: PDF_H },
          }),
        ),
        ...marks.map((m, i) => createElement(View, { key: `m${i}`, style: { position: "absolute", backgroundColor: "#000000", ...m } })),
      );
    doc = createElement(Document, { title, author: c.full_name, creator: "bertin.dev" }, sheet(recto, "r"), sheet(verso, "v"));
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- le typage de renderToBuffer attend un élément <Document>
  return new Uint8Array(await renderToBuffer(doc as any));
}

/** Photo encodée pour la vCard (si la carte l'affiche). */
export async function vcardPhoto(c: CardDesign) {
  if (!(c.show_photo || c.template === "portrait" || c.template === "violet")) return undefined;
  const photo = await photoData(c);
  return photo.base64.length < 300_000 ? photo : undefined; // fiche contact légère
}
