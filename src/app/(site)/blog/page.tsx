import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { BlogIndex } from "@/components/blog-index";

export const metadata: Metadata = pageMetadata("/blog", {
  title: "Blog",
  description: "Astuces web, mobile et Windows, découvertes et coulisses du site : je partage mes connaissances en développement.",
});

export default function BlogPage() {
  return <BlogIndex />;
}
