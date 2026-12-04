import Link from "next/link";
import type { BlogItem } from "./article-row";

/** Clé d'archive « AAAA-MM » à l'heure de Douala. */
export function monthKey(iso: string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Douala", year: "numeric", month: "2-digit" }).format(new Date(iso)).slice(0, 7);
}

function monthLabel(key: string) {
  const label = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${key}-15T00:00:00Z`));
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function Bloc({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-10 first:mt-0">
      <h2 className="text-2xl text-white [font-variant:small-caps]">{title}</h2>
      {children}
    </div>
  );
}

const linkCls = "flex justify-between gap-2 py-0.5 text-[#9e9e9e] transition-colors hover:text-brand-strong aria-[current=page]:text-white";

/** Barre latérale de l'ancien blog : recherche, catégories, archives. */
export function BlogSidebar({
  posts,
  categories,
  currentCategory,
}: {
  posts: BlogItem[];
  categories: { id: number; name: string; slug: string }[];
  currentCategory?: string;
}) {
  const archives = new Map<string, number>();
  for (const p of posts) if (p.published_at) archives.set(monthKey(p.published_at), (archives.get(monthKey(p.published_at)) ?? 0) + 1);

  return (
    <aside className="relative border-navy bg-[#282828] py-10 pr-[7%] pl-[calc(11%+15px)] text-sm leading-[18px] lg:sticky lg:top-16 lg:min-h-[calc(100vh-4rem)]">
      <span aria-hidden className="absolute inset-y-0 left-0 w-[15px] border border-[#1c455f] bg-surface-2" />

      <Bloc title="Rechercher">
        <form action="/blog" method="get" role="search" className="mt-2 flex">
          <label htmlFor="blog-q" className="sr-only">
            Rechercher un article
          </label>
          <input id="blog-q" name="q" type="search" className="h-7 min-w-0 flex-1 border-0 bg-[#ddd] px-2 text-[#222] outline-none" />
          <button className="h-7 w-7 bg-surface-2 font-bold text-white" aria-label="Lancer la recherche">
            &gt;
          </button>
        </form>
      </Bloc>

      <Bloc title="Catégories">
        <ul className="mt-2.5">
          {categories.map((c) => (
            <li key={c.id}>
              <Link href={`/blog/categorie/${c.slug}`} aria-current={currentCategory === c.slug ? "page" : undefined} className={linkCls}>
                {c.name}
                <span className="text-[#5a5a5a]">{posts.filter((p) => p.category?.slug === c.slug).length}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Bloc>

      <Bloc title="Archives">
        <ul className="mt-2.5">
          {[...archives].map(([key, n]) => (
            <li key={key}>
              <Link href={`/blog?mois=${key}`} className={linkCls}>
                {monthLabel(key)}
                <span className="text-[#5a5a5a]">{n}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Bloc>

      <p className="mt-12 text-xs [font-variant:small-caps]" title="Consultant Développeur">
        <em>© bertin.dev</em>
      </p>
    </aside>
  );
}
