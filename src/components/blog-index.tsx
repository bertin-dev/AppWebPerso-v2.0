import { Suspense } from "react";
import { getCommentCounts, getPostCategories, getPosts } from "@/lib/data";
import { mediaUrl } from "@/lib/supabase/env";
import type { Post } from "@/lib/types";
import type { BlogItem } from "@/components/blog/article-row";
import { BlogList, FilteredList } from "@/components/blog/blog-list";
import { BlogSidebar, monthKey } from "@/components/blog/sidebar";

export function toBlogItem(p: Post, counts: Record<number, number>): BlogItem {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    keywords: p.keywords,
    published_at: p.published_at,
    category: p.post_categories ? { name: p.post_categories.name, slug: p.post_categories.slug } : null,
    cover: mediaUrl(p.cover_path) ?? null,
    comments: counts[p.id] ?? 0,
  };
}

/** Données communes au blog : tous les articles + catégories. */
export async function getBlogData() {
  const [posts, categories, counts] = await Promise.all([getPosts(), getPostCategories(), getCommentCounts()]);
  return { items: posts.map((p) => toBlogItem(p, counts)), categories };
}

/** Mise en page de l'ancien blog : contenu à gauche, barre latérale à droite. */
export function BlogLayout({ children, sidebar }: { children: React.ReactNode; sidebar: React.ReactNode }) {
  return (
    <section id="blog" className="grid lg:grid-cols-[minmax(0,1fr)_20%]">
      <div className="min-w-0 px-4 py-8 sm:px-6 lg:px-8">{children}</div>
      {sidebar}
    </section>
  );
}

export async function BlogIndex({ category }: { category?: string }) {
  const { items, categories } = await getBlogData();
  const posts = category ? items.filter((p) => p.category?.slug === category) : items;
  const monthKeys = Object.fromEntries(posts.filter((p) => p.published_at).map((p) => [p.id, monthKey(p.published_at!)]));
  const name = categories.find((c) => c.slug === category)?.name;

  return (
    <BlogLayout sidebar={<BlogSidebar posts={items} categories={categories} currentCategory={category} />}>
      <h1 className="sr-only">{name ? `Blog — ${name}` : "Blog"}</h1>
      {name && <p className="mb-2 text-sm text-muted">Catégorie : <span className="text-white">{name}</span></p>}
      {posts.length === 0 ? (
        <p className="py-16 text-center text-muted">Aucun article pour le moment.</p>
      ) : (
        <Suspense fallback={<FilteredList posts={posts} monthKeys={monthKeys} />}>
          <BlogList posts={posts} monthKeys={monthKeys} />
        </Suspense>
      )}
    </BlogLayout>
  );
}
