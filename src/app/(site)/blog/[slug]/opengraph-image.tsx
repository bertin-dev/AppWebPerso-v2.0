import { getPost, readingMinutes } from "@/lib/data";
import { ogImage, ogSize } from "@/lib/og";

export const alt = "Article du blog de Bertin Mounok";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = await getPost((await params).slug);
  return ogImage({
    eyebrow: post ? `Blog · ${post.post_categories?.name ?? "Article"} · ${readingMinutes(post.content)} min` : "Blog",
    title: post?.title ?? "Blog",
    tags: post?.keywords ?? [],
  });
}
