import Link from "next/link";
import { IconSearch } from "@/components/icons";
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
      <h2 className="flex items-center gap-2 text-2xl text-white [font-variant:small-caps]"><span aria-hidden className="h-4 w-1 rounded-full bg-[image:var(--gradient-brand)]" />{title}</h2>
      {children}
    </div>
  );
}

const badge = "rounded-full bg-black/40 px-2 font-mono text-[11px] leading-[18px] text-[#777]";
const linkCls = "flex items-center justify-between gap-2 rounded-md px-1.5 py-1 -mx-1.5 hover:bg-white/5 text-[#9e9e9e] transition-colors hover:text-brand-strong aria-[current=page]:text-white";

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

  const kw = new Map<string, number>();
  for (const p of posts) for (const k of p.keywords) kw.set(k.toLowerCase(), (kw.get(k.toLowerCase()) ?? 0) + 1);
  const tags = [...kw].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 16);

  return (
    <aside className="relative border-navy bg-[#282828] py-10 pr-[7%] pl-[calc(11%+15px)] text-sm leading-[18px] lg:sticky lg:top-16 lg:min-h-[calc(100vh-4rem)]">
      <span aria-hidden className="absolute inset-y-0 left-0 w-[15px] border border-[#1c455f] bg-surface-2" />

      <Bloc title="Rechercher">
        <form action="/blog" method="get" role="search" className="group mt-3 flex items-center rounded-lg border border-navy bg-black/30 transition focus-within:border-brand">
          <label htmlFor="blog-q" className="sr-only">
            Rechercher un article
          </label>
          <IconSearch className="ml-2.5 size-4 shrink-0 text-muted group-focus-within:text-brand-strong" />
          <input id="blog-q" name="q" type="search" placeholder="Mot-clé, techno…" className="h-9 min-w-0 flex-1 border-0 bg-transparent px-2 text-text outline-none placeholder:text-[#666]" />
          <button className="mr-1 grid h-7 w-7 place-items-center rounded-md bg-surface-2 font-bold text-white transition hover:bg-brand" aria-label="Lancer la recherche">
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
                <span className={badge}>{posts.filter((p) => p.category?.slug === c.slug).length}</span>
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
                <span className={badge}>{n}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Bloc>

      {tags.length > 0 && (
        <Bloc title="Mots-clés">
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {tags.map(([k, n]) => (
              <li key={k}>
                <Link href={`/blog?q=${encodeURIComponent(k)}`} className="block rounded-md border border-navy bg-black/20 px-2 py-0.5 text-xs text-[#9e9e9e] transition hover:border-brand hover:text-white">
                  #{k} {n > 1 && <sup className="text-brand">{n}</sup>}
                </Link>
              </li>
            ))}
          </ul>
        </Bloc>
      )}

      <a href="/blog/rss.xml" className="mt-10 inline-flex items-center gap-2 text-xs text-[#9e9e9e] transition hover:text-[#f26522]">
        <span aria-hidden className="grid size-5 place-items-center rounded bg-[#f26522] text-[10px] font-bold text-white">
          RSS
        </span>
        S&apos;abonner au flux
      </a>

      <p className="mt-12 text-xs [font-variant:small-caps]" title="Développeur Fullstack">
        <em>© bertin.dev</em>
      </p>
    </aside>
  );
}
