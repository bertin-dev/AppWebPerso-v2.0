import { renderToBuffer } from "@react-pdf/renderer";
import { cacheLife, cacheTag } from "next/cache";
import { createElement } from "react";
import { getCv } from "@/lib/cv";
import { CvDocument } from "@/lib/cv-pdf";
import { TAGS } from "@/lib/data";

/** PDF généré depuis le contenu du CV (Supabase), régénéré quand le CV change dans /admin. */
async function renderCv(): Promise<Uint8Array> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.cv);
  const cv = await getCv();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- le typage de renderToBuffer attend un élément <Document>
  return new Uint8Array(await renderToBuffer(createElement(CvDocument, { cv }) as any));
}

export async function GET() {
  const pdf = await renderCv();
  return new Response(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'inline; filename="CV-Bertin-Mounok.pdf"',
    },
  });
}
