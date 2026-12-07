"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArticleRow, FeaturedArticle, type BlogItem } from "./article-row";

const PER_PAGE = 5;
const pageCls = "grid size-9 place-items-center rounded-lg border border-navy bg-[#282828] font-mono text-sm text-[#999] transition hover:border-brand/60 hover:text-white";
const norm = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Liste paginée, filtrée par ?q= (recherche) et ?mois=AAAA-MM (archives). */
export function BlogList({ posts, monthKeys, feature }: { posts: BlogItem[]; monthKeys: Record<number, string>; feature?: boolean }) {
  const sp = useSearchParams();
  return <FilteredList posts={posts} monthKeys={monthKeys} feature={feature} q={sp.get("q") ?? ""} month={sp.get("mois") ?? ""} page={Number(sp.get("page")) || 1} />;
}

type ListProps = { posts: BlogItem[]; monthKeys: Record<number, string>; feature?: boolean; q?: string; month?: string; page?: number };

export function FilteredList({ posts, monthKeys, feature, q = "", month = "", page = 1 }: ListProps) {
  const needle = norm(q.trim());
  // Sans filtre, le dernier article est mis « à la une » au-dessus de la liste (page 1)
  const featured = feature && !needle && !month && posts.length > 1 ? posts[0] : null;
  const filtered = (featured ? posts.slice(1) : posts).filter(
    (p) =>
      (!month || monthKeys[p.id] === month) &&
      (!needle || norm([p.title, p.excerpt ?? "", p.category?.name ?? "", ...p.keywords].join(" ")).includes(needle)),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(Math.max(1, page), pages);
  const shown = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);
  const link = (n: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (month) params.set("mois", month);
    if (n > 1) params.set("page", String(n));
    const s = params.toString();
    return s ? `?${s}` : "?";
  };

  return (
    <>
      {(needle || month) && (
        <p className="mb-2 text-sm text-muted">
          {filtered.length} résultat(s){q && <> pour « {q} »</>}
          {month && <> en {month.split("-").reverse().join("/")}</>} —{" "}
          <Link href="/blog" className="text-brand hover:text-brand-strong">
            tout afficher
          </Link>
        </p>
      )}
      {featured && current === 1 && <FeaturedArticle post={featured} />}
      {featured && current === 1 && <h2 className="title-caps mb-4 text-xl text-muted">Articles précédents</h2>}
      {shown.length === 0 ? (
        <p className="py-16 text-center text-muted">Aucun article trouvé.</p>
      ) : (
        <div className="[&>article:nth-child(2n)]:bg-black/20">
          {shown.map((p) => (
            <ArticleRow key={p.id} post={p} />
          ))}
        </div>
      )}
      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-1.5">
          {current > 1 && (
            <Link href={link(current - 1)} rel="prev" className={pageCls} aria-label="Page précédente">
              ‹
            </Link>
          )}
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) =>
            n === current ? (
              <span key={n} aria-current="page" className={`${pageCls} border-brand bg-brand/20 text-white`}>
                {n}
              </span>
            ) : (
              <Link key={n} href={link(n)} className={pageCls}>
                {n}
              </Link>
            ),
          )}
          {current < pages && (
            <Link href={link(current + 1)} rel="next" className={pageCls} aria-label="Page suivante">
              ›
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
