import { getProject } from "@/lib/data";
import { ogImage, ogSize } from "@/lib/og";
import { PLATFORMS } from "@/lib/site";
import { techList } from "@/components/project-card";

export const alt = "Réalisation de Bertin Mounok";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const project = await getProject((await params).slug);
  return ogImage({
    eyebrow: project ? `Portfolio · ${PLATFORMS[project.platform].label}` : "Portfolio",
    title: project?.title ?? "Réalisation",
    tags: project ? techList(project.languages, project.frameworks, project.dbms) : [],
  });
}
