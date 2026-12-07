import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getComments, getPost, getPosts } from "@/lib/data";
import { site } from "@/lib/site";
import { ArticleRow } from "@/components/blog/article-row";
import { BlogSidebar } from "@/components/blog/sidebar";
import { BlogLayout, getBlogData, toBlogItem } from "@/components/blog-index";
import { Comments } from "@/components/comments";
import { Markdown } from "@/components/ui";
import { CopyButton } from "@/components/copy-button";
import { JsonLd } from "@/components/json-ld";
import { ViewBeacon } from "@/components/view-beacon";
import Link from "next/link";
import Image from "next/image";
import type { BlogItem } from "@/components/blog/article-row";

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: "__aucun-article__" }];
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return { title: "Article introuvable" };
  return {
    title: post.title,
    description: post.excerpt ?? undefined,
    keywords: post.keywords,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      locale: "fr_FR",
      siteName: site.name,
      title: post.title,
      description: post.excerpt ?? undefined,
      url: `/blog/${post.slug}`,
      publishedTime: post.published_at ?? undefined,
      modifiedTime: post.updated_at ?? undefined,
      authors: [site.name],
      section: post.post_categories?.name,
      tags: post.keywords,
    },
  };
}

function ShareBar({ url, title }: { url: string; title: string }) {
  const u = encodeURIComponent(url);
  const links = [
    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${u}`],
    ["X", `https://x.com/intent/post?url=${u}&text=${encodeURIComponent(title)}`],
    ["LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${u}`],
  ];
  return (
    <aside className="mt-12 flex flex-wrap items-center justify-between gap-3 bg-black/20 px-4 py-2.5 text-sm">
      <span>
        Par <cite className="not-italic">bertin.dev <span className="text-muted">(Bertin Mounok)</span></cite>
      </span>
      <span className="flex items-center gap-4">
        <CopyButton value={url} label="Copier le lien" />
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
  const idx = items.findIndex((p) => p.id === post.id);
  const newer = idx > 0 ? items[idx - 1] : null;
  const older = idx >= 0 && idx < items.length - 1 ? items[idx + 1] : null;
  const others = items.filter((p) => p.id !== post.id);
  const related = [
    ...others.filter((p) => item.category && p.category?.slug === item.category.slug),
    ...others.filter((p) => !item.category || p.category?.slug !== item.category.slug),
  ].slice(0, 3);

  return (
    <BlogLayout sidebar={<BlogSidebar posts={items} categories={categories} currentCategory={item.category?.slug} />}>
      <div aria-hidden className="read-progress fixed inset-x-0 top-16 z-40 h-0.5 origin-left scale-x-0 bg-[image:var(--gradient-brand)] shadow-[0_0_10px_rgb(36_135_199)]" />
      <ArticleRow
        post={item}
        headingLevel={1}
        body={
          <div className="mt-4 px-4 text-justify text-[#bbb]">
            <p className="mb-6 flex flex-wrap gap-2 font-mono text-[11px] text-muted">
              <span className="chip">⏱ {item.minutes} min de lecture</span>
              {item.category && <span className="chip">{item.category.name}</span>}
            </p>
            <Markdown>{post.content}</Markdown>
          </div>
        }
        footer={<ShareBar url={`${site.url}/blog/${post.slug}`} title={post.title} />}
      />

      {/* Commentaires sur toute la largeur, sous l'article (et non dans la colonne de l'illustration) */}
      <div className="px-1 md:px-4">
        <Comments postId={post.id} comments={comments} />
      </div>

      {related.length > 0 && (
        <section aria-labelledby="similaires" className="mt-14 px-1">
          <h2 id="similaires" className="title-caps text-2xl">
            À lire <span className="text-gradient">aussi</span>
          </h2>
          <div className="rule-gradient mt-3" />
          <ul className="reveal-stagger mt-6 grid gap-4 sm:grid-cols-3">
            {related.map((r) => (
              <li key={r.id}>
                <RelatedCard post={r} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {(newer || older) && (
        <nav aria-label="Autres articles" className="mt-10 grid gap-4 px-1 sm:grid-cols-2">
          {older ? (
            <Link href={`/blog/${older.slug}`} rel="prev" className="card card-hover group p-5">
              <span className="font-mono text-xs text-muted">← Article précédent</span>
              <span className="mt-2 block font-bold text-white [font-variant:small-caps]">{older.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {newer && (
            <Link href={`/blog/${newer.slug}`} rel="next" className="card card-hover group p-5 text-right">
              <span className="font-mono text-xs text-muted">Article suivant →</span>
              <span className="mt-2 block font-bold text-white [font-variant:small-caps]">{newer.title}</span>
            </Link>
          )}
        </nav>
      )}

      <ViewBeacon slug={post.slug} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.excerpt ?? undefined,
          image: item.cover ?? undefined,
          datePublished: post.published_at ?? undefined,
          dateModified: post.updated_at ?? post.published_at ?? undefined,
          keywords: post.keywords.join(", "),
          articleSection: item.category?.name,
          wordCount: post.content.split(/\s+/).filter(Boolean).length,
          timeRequired: `PT${item.minutes}M`,
          commentCount: comments.length,
          inLanguage: "fr-FR",
          mainEntityOfPage: `${site.url}/blog/${post.slug}`,
          author: { "@type": "Person", name: site.name, url: site.url },
          publisher: { "@type": "Person", name: site.name, url: site.url },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Accueil", item: site.url },
            { "@type": "ListItem", position: 2, name: "Blog", item: `${site.url}/blog` },
            { "@type": "ListItem", position: 3, name: post.title, item: `${site.url}/blog/${post.slug}` },
          ],
        }}
      />
    </BlogLayout>
  );
}

function RelatedCard({ post }: { post: BlogItem }) {
  return (
    <Link href={`/blog/${post.slug}`} className="card card-hover group block h-full overflow-hidden">
      <div className="relative aspect-[16/9] overflow-hidden bg-surface-2">
        {post.cover ? (
          <Image src={post.cover} alt="" fill sizes="(min-width: 640px) 25vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
        ) : (
          <div className="bg-grid grid h-full place-items-center font-mono text-2xl text-brand/40">{"</>"}</div>
        )}
      </div>
      <div className="p-4">
        <p className="font-mono text-[10px] tracking-wider text-muted uppercase">
          {post.category?.name ?? "Blog"} · {post.minutes} min
        </p>
        <p className="mt-1.5 line-clamp-2 font-bold text-white [font-variant:small-caps]">{post.title}</p>
      </div>
    </Link>
  );
}
