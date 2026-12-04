import type { Metadata } from "next";
import { site } from "@/lib/site";

/**
 * Métadonnées d'une page : URL canonique + Open Graph complet.
 * (Next fusionne `openGraph` de façon superficielle : on répète donc les champs communs.)
 */
export function pageMetadata(path: string, { title, description, type = "website", ...rest }: Metadata & { title: string; description: string; type?: "website" | "article" | "profile" }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type, locale: "fr_FR", siteName: site.name, url: path, title: `${title} — ${site.name}`, description },
    ...rest,
  };
}
