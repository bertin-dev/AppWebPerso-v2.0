import { ImageResponse } from "next/og";
import { renderCardPng } from "@/lib/card-render";
import { getFeaturedCard } from "@/lib/cards";
import { ogImage, ogSize } from "@/lib/og";
import { site } from "@/lib/site";

export const alt = "Carte de visite de Bertin Mounok";
export const size = ogSize;
export const contentType = "image/png";

/** Aperçu de partage de /carte : la carte mise en avant elle-même, sur fond sombre. */
export default async function Image() {
  const card = await getFeaturedCard();
  if (!card) return ogImage({ eyebrow: "Carte de visite", title: `${site.name} — coordonnées` });
  const recto = Buffer.from(await renderCardPng(card, "recto")).toString("base64");
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(circle at 50% 40%, #1d4f73 0%, #192730 50%, #10171c 100%)",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/png;base64,${recto}`} width={820} height={531} alt="" style={{ borderRadius: 28, boxShadow: "0 40px 80px rgba(0,0,0,0.6)" }} />
      </div>
    ),
    ogSize,
  );
}
