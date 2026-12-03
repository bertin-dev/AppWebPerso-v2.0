import Link from "next/link";
import { getPostCategories, getPosts } from "@/lib/data";
import { EmptyState, PageHeader, PostCard } from "@/components/ui";

export async function BlogIndex({ category }: { category?: string }) {
  const [posts, categories] = await Promise.all([getPosts(category), getPostCategories()]);
  return (
    <>
      <PageHeader eyebrow="Blog" title="Partager ce que j'apprends">
        Après avoir tant appris sur internet, quoi de plus normal que de partager mes connaissances à mon tour.
      </PageHeader>
      <div className="container-page py-12">
        <nav aria-label="Catégories" className="mb-8 flex flex-wrap gap-2">
          <Link href="/blog" aria-current={!category ? "page" : undefined} className="btn-secondary aria-[current=page]:border-brand aria-[current=page]:text-brand">
            Tous
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/blog/categorie/${c.slug}`}
              aria-current={category === c.slug ? "page" : undefined}
              className="btn-secondary aria-[current=page]:border-brand aria-[current=page]:text-brand"
            >
              {c.name}
            </Link>
          ))}
        </nav>
        {posts.length === 0 ? (
          <EmptyState>Aucun article pour le moment.</EmptyState>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

