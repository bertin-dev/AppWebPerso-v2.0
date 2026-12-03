import type { MetadataRoute } from "next";
import { getPosts, getProjects } from "@/lib/data";
import { PLATFORMS, site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts] = await Promise.all([getProjects(), getPosts()]);
  const pages = ["", "/portfolio", "/competences", "/services", "/blog", "/culture", "/a-propos", "/contact"];
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}` })),
    ...Object.keys(PLATFORMS).map((p) => ({ url: `${site.url}/services/${p}` })),
    ...projects.map((p) => ({ url: `${site.url}/portfolio/${p.slug}` })),
    ...posts.map((p) => ({ url: `${site.url}/blog/${p.slug}`, lastModified: p.updated_at })),
  ];
}
