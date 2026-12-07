import { permanentRedirect } from "next/navigation";
import { getPosts } from "@/lib/data";

/** Ancienne URL d'article (?id_page=7&article=N) → /blog/<slug>, pour conserver le référencement. */
export async function GET(_req: Request, { params }: RouteContext<"/blog/id/[id]">) {
  const id = Number((await params).id);
  const post = (await getPosts()).find((p) => p.id === id);
  permanentRedirect(post ? `/blog/${post.slug}` : "/blog");
}
