import type { Metadata } from "next";
import { BlogIndex } from "@/components/blog-index";

export const metadata: Metadata = {
  title: "Blog",
  description: "Astuces web, mobile et Windows, découvertes et coulisses du site : je partage mes connaissances en développement.",
};

export default function BlogPage() {
  return <BlogIndex />;
}
