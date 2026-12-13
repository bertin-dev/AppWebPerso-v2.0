import type { MetadataRoute } from "next";
import { getPostCategories, getPosts, getProjects } from "@/lib/data";
import { allMissions, getCv } from "@/lib/cv";
import { experiencePath } from "@/lib/slug";
import { PLATFORMS, site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts, categories, cv] = await Promise.all([getProjects(), getPosts(), getPostCategories(), getCv()]);
  const lastPost = posts.reduce<string | undefined>((max, p) => (!max || p.updated_at > max ? p.updated_at : max), undefined);
  const pages: [string, number, MetadataRoute.Sitemap[number]["changeFrequency"]][] = [
    ["", 1, "weekly"],
    ["/portfolio", 0.9, "monthly"],
    ["/services", 0.9, "monthly"],
    ["/competences", 0.8, "monthly"],
    ["/a-propos", 0.8, "monthly"],
    ["/blog", 0.8, "weekly"],
    ["/contact", 0.7, "yearly"],
    ["/methode", 0.7, "yearly"],
    ["/temoignage", 0.6, "monthly"],
    ["/carte", 0.5, "yearly"],
    ["/culture", 0.3, "yearly"],
    ["/mentions-legales", 0.2, "yearly"],
  ];
  return [
    ...pages.map(([p, priority, changeFrequency]) => ({
      url: `${site.url}${p}`,
      priority,
      changeFrequency,
      lastModified: p === "/blog" ? lastPost : undefined,
    })),
    ...Object.keys(PLATFORMS).map((p) => ({ url: `${site.url}/services/${p}`, priority: 0.8, changeFrequency: "monthly" as const })),
    ...projects.map((p) => ({
      url: `${site.url}/portfolio/${p.slug}`,
      priority: 0.7,
      changeFrequency: "yearly" as const,
    })),
    ...allMissions(cv).map((m) => ({ url: `${site.url}/portfolio/missions/${m.slug}`, priority: 0.6, changeFrequency: "yearly" as const })),
    ...cv.experiences.map((e) => ({ url: `${site.url}${experiencePath(e.company)}`, priority: 0.6, changeFrequency: "yearly" as const })),
    ...categories.map((c) => ({ url: `${site.url}/blog/categorie/${c.slug}`, priority: 0.5, changeFrequency: "weekly" as const })),
    ...posts.map((p) => ({ url: `${site.url}/blog/${p.slug}`, priority: 0.6, changeFrequency: "monthly" as const, lastModified: p.updated_at })),
  ];
}
