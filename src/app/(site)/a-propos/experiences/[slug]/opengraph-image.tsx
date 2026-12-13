import { experienceBySlug, getCv } from "@/lib/cv";
import { ogImage, ogSize } from "@/lib/og";

export const alt = "Expérience de Bertin Mounok";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const e = experienceBySlug(await getCv(), (await params).slug);
  return ogImage({
    eyebrow: e ? `${e.role} · ${e.period}` : "Expérience",
    title: e?.company ?? "Expérience",
    tags: e ? [...(e.missions ?? []).map((m) => m.name), ...(e.stack ?? [])] : [],
  });
}
