import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getComments, getPost, getPosts } from "@/lib/data";
import { site } from "@/lib/site";
import { mediaUrl } from "@/lib/supabase/env";
import { ArticleRow } from "@/components/blog/article-row";
import { BlogSidebar } from "@/components/blog/sidebar";
import { BlogLayout, getBlogData, toBlogItem } from "@/components/blog-index";
import { Comments } from "@/components/comments";
import { Markdown } from "@/components/ui";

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

function ShareBar({ url, title }: { url: string; title: string }) {
  const u = encodeURIComponent(url);
  const links = [
    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${u}`],
    ["Twitter", `https://twitter.com/intent/tweet?url=${u}&text=${encodeURIComponent(title)}`],
    ["LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${u}`],
  ];
  return (
    <aside className="mt-12 flex flex-wrap items-center justify-between gap-3 bg-black/20 px-4 py-2.5 text-sm">
      <span>
        Par <cite className="not-italic">bertin.dev <span className="text-muted">(Bertin Mounok)</span></cite>
      </span>
      <span className="flex gap-4">
        {links.map(([label, href]) => (
          <a key={label} href={href} target="_blank" rel="noopener noreferrer" title={`Partager sur ${label}`} className="text-muted hover:text-brand-strong">
            {label}
          </a>
        ))}
      </span>
    </aside>
  );
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  const [comments, { items, categories }] = await Promise.all([getComments(post.id), getBlogData()]);
  const item = toBlogItem(post, { [post.id]: comments.length });

  return (
    <BlogLayout sidebar={<BlogSidebar posts={items} categories={categories} currentCategory={item.category?.slug} />}>
      <ArticleRow
        post={item}
        headingLevel={1}
        body={
          <div className="mt-4 px-4 text-justify text-[#bbb]">
            <Markdown>{post.content}</Markdown>
          </div>
        }
        footer={<ShareBar url={`${site.url}/blog/${post.slug}`} title={post.title} />}
        aside={<Comments postId={post.id} comments={comments} />}
      />
    </BlogLayout>
  );
}
