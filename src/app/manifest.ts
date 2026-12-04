import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.title,
    short_name: "bertin.dev",
    description: site.description,
    start_url: "/",
    display: "standalone",
    lang: "fr",
    background_color: "#2f2f2f",
    theme_color: "#192730",
    icons: [{ src: "/img/bertin-mounok.png", sizes: "any", type: "image/png" }],
  };
}
