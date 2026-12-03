import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getComments, getPost, getPosts } from "@/lib/data";
import { mediaUrl } from "@/lib/supabase/env";
import { Comments } from "@/components/comments";
import { formatDate, Markdown } from "@/components/ui";

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: "__aucun-article__" }];
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return { title: "Article introuvable" };
  const cover = mediaUrl(post.cover_path);
  return {
    title: post.title,
    description: post.excerpt ?? undefined,
    keywords: post.keywords,
    openGraph: { type: "article", publishedTime: post.published_at ?? undefined, images: cover ? [cover] : undefined },
  };
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  const comments = await getComments(post.id);
  const cover = mediaUrl(post.cover_path);

  return (
    <article className="container-page max-w-3xl py-12">
      <Link href="/blog" className="text-sm text-muted hover:text-text">
        ← Blog
      </Link>
      <header className="mt-6">
        <p className="text-sm text-muted">
          {post.post_categories && (
            <Link href={`/blog/categorie/${post.post_categories.slug}`} className="font-medium text-accent hover:underline">
              {post.post_categories.name}
            </Link>
          )}
          {post.post_categories && " · "}
          <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at)}</time>
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-balance sm:text-5xl">{post.title}</h1>
      </header>
      {cover && (
        <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-xl bg-surface-2">
          <Image src={cover} alt="" fill priority sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
        </div>
      )}
      <div className="mt-10">
        <Markdown>{post.content}</Markdown>
      </div>
      {post.keywords.length > 0 && (
        <ul className="mt-10 flex flex-wrap gap-2" aria-label="Mots-clés">
          {post.keywords.map((k) => (
            <li key={k} className="chip">
              #{k}
            </li>
          ))}
        </ul>
      )}
      <Comments postId={post.id} comments={comments} />
    </article>
  );
}
