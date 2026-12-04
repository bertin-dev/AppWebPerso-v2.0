"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArticleRow, type BlogItem } from "./article-row";

const PER_PAGE = 5;
const norm = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Liste paginée, filtrée par ?q= (recherche) et ?mois=AAAA-MM (archives). */
export function BlogList({ posts, monthKeys }: { posts: BlogItem[]; monthKeys: Record<number, string> }) {
  const sp = useSearchParams();
  return <FilteredList posts={posts} monthKeys={monthKeys} q={sp.get("q") ?? ""} month={sp.get("mois") ?? ""} page={Number(sp.get("page")) || 1} />;
}

export function FilteredList({ posts, monthKeys, q = "", month = "", page = 1 }: { posts: BlogItem[]; monthKeys: Record<number, string>; q?: string; month?: string; page?: number }) {
  const needle = norm(q.trim());
  const filtered = posts.filter(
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
        <nav aria-label="Pagination" className="mt-6 flex justify-center">
          <div className="bg-[#282828] px-2">
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) =>
              n === current ? (
                <span key={n} aria-current="page" className="inline-block h-[30px] w-[35px] text-center leading-[30px] text-white">
                  {n}
                </span>
              ) : (
                <Link key={n} href={link(n)} className="inline-block h-[30px] w-[35px] text-center leading-[30px] text-[#999] hover:text-brand-strong">
                  {n}
                </Link>
              ),
            )}
            {current < pages && (
              <Link href={link(current + 1)} title="Suivant" className="inline-block h-[30px] w-[35px] text-center leading-[30px] text-[#999] hover:text-brand-strong">
                &gt;&gt;
              </Link>
            )}
          </div>
        </nav>
      )}
    </>
  );
}
