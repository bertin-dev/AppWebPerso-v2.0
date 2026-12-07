import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const ogSize = { width: 1200, height: 630 };

/** Portrait encodé en data URL (Satori n'accepte pas les chemins relatifs). */
async function portrait() {
  const buf = await readFile(path.join(process.cwd(), "public/img/bertin-mounok.png"));
  return `data:image/png;base64,${buf.toString("base64")}`;
}

/** Image de partage (Open Graph / X) aux couleurs du site. */
export async function ogImage({ eyebrow, title, tags = [], footer }: { eyebrow: string; title: string; tags?: string[]; footer?: string }) {
  const photo = await portrait();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          padding: 64,
          color: "#e8eef2",
          background: "radial-gradient(circle at 15% 10%, #1d4f73 0%, #192730 45%, #121a20 100%)",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", flex: 1, paddingRight: 48 }}>
          <div style={{ display: "flex", fontSize: 26, letterSpacing: 4, textTransform: "uppercase", color: "#5fb4ea" }}>{eyebrow}</div>
          <div style={{ display: "flex", marginTop: 24, fontSize: title.length > 60 ? 52 : 64, fontWeight: 700, lineHeight: 1.1, color: "#ffffff" }}>{title.charAt(0).toUpperCase() + title.slice(1)}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 32 }}>
            {tags.slice(0, 6).map((t) => (
              <div key={t} style={{ display: "flex", padding: "6px 16px", borderRadius: 999, border: "2px solid #2487c7", color: "#9fd3f5", fontSize: 24 }}>
                {t}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", marginTop: "auto", alignItems: "center", gap: 16, fontSize: 26, color: "#9aa9b4" }}>
            <div style={{ display: "flex", width: 48, height: 6, borderRadius: 3, background: "linear-gradient(90deg, #2487c7, #5fb4ea)" }} />
            {footer ?? `${site.name} · ${new URL(site.url).host}`}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt="" width={300} height={300} style={{ borderRadius: 40, border: "6px solid #2487c7", objectFit: "cover" }} />
        </div>
      </div>
    ),
    ogSize,
  );
}
