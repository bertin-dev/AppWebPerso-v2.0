import { allMissions, getCv } from "@/lib/cv";
import { ogImage, ogSize } from "@/lib/og";

export const alt = "Réalisation de Bertin Mounok";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = allMissions(await getCv()).find((m) => m.slug === slug);
  return ogImage({
    eyebrow: entry?.experience ? `Réalisé chez ${entry.experience.company}` : "Mission freelance",
    title: entry?.mission.name ?? "Réalisation",
    tags: entry?.mission.stack ?? [],
  });
}
