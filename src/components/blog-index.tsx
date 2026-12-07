import Link from "next/link";
import { Suspense } from "react";
import { getCommentCounts, getPostCategories, getPosts, readingMinutes } from "@/lib/data";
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
    minutes: p.reading_minutes ?? readingMinutes(p.content ?? ""),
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
      <header className="bg-grid relative mb-8 overflow-hidden rounded-2xl border border-navy/70 px-6 py-8 sm:px-8">
        <div aria-hidden className="absolute -top-24 -right-10 h-56 w-96 rounded-full bg-brand/20 blur-3xl" />
        <p className="eyebrow relative">{name ? "Catégorie" : "Blog"}</p>
        <h1 className="title-caps relative mt-3 text-4xl text-balance sm:text-5xl">
          {name ? (
            <span className="text-gradient">{name}</span>
          ) : (
            <>
              Notes de <span className="text-gradient">développeur</span>
            </>
          )}
        </h1>
        <p className="relative mt-3 max-w-2xl text-muted">
          Astuces web, mobile et Windows, retours d&apos;expérience et coulisses de mes projets.
        </p>
        <p className="relative mt-5 flex flex-wrap gap-2 font-mono text-xs">
          <span className="chip">{posts.length} article{posts.length > 1 ? "s" : ""}</span>
          <span className="chip">{categories.length} catégories</span>
          {name && (
            <Link href="/blog" className="chip transition hover:border-brand">
              ← Tous les articles
            </Link>
          )}
        </p>
      </header>

      {/* Mobile : catégories et recherche accessibles avant la liste (la barre latérale passe en bas) */}
      <nav aria-label="Catégories" className="mb-8 lg:hidden">
        <form action="/blog" method="get" role="search" className="flex items-center rounded-lg border border-navy bg-black/30 focus-within:border-brand">
          <label htmlFor="blog-q-m" className="sr-only">
            Rechercher un article
          </label>
          <input id="blog-q-m" name="q" type="search" placeholder="Rechercher un article…" className="h-10 min-w-0 flex-1 border-0 bg-transparent px-3 text-text outline-none placeholder:text-[#666]" />
          <button className="mr-1 h-8 rounded-md bg-surface-2 px-3 text-sm text-white">OK</button>
        </form>
        <ul className="mt-3 flex flex-wrap gap-2">
          {categories.map((c) => (
            <li key={c.id}>
              <Link
                href={`/blog/categorie/${c.slug}`}
                aria-current={c.slug === category ? "page" : undefined}
                className="block rounded-full border border-navy px-3 py-1 text-xs text-muted aria-[current=page]:border-brand aria-[current=page]:text-white"
              >
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {posts.length === 0 ? (
        <p className="py-16 text-center text-muted">Aucun article pour le moment.</p>
      ) : (
        <Suspense fallback={<FilteredList posts={posts} monthKeys={monthKeys} feature={!category} />}>
          <BlogList posts={posts} monthKeys={monthKeys} feature={!category} />
        </Suspense>
      )}
    </BlogLayout>
  );
}
