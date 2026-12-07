import { ogImage, ogSize } from "@/lib/og";
import { site } from "@/lib/site";

export const alt = site.title;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    eyebrow: `${site.jobTitle} · ${site.location}`,
    title: "De l'analyse au déploiement, des applications web et mobiles robustes",
    tags: [".NET", "Laravel", "React", "React Native", "Flutter", "Azure"],
  });
}
