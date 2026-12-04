import Image from "next/image";
import Link from "next/link";

/** Article tel qu'affiché dans les listes du blog (données sérialisables). */
export type BlogItem = {
  id: number;
  slug: string;
  title: string;
  excerpt: string | null;
  keywords: string[];
  published_at: string | null;
  category: { name: string; slug: string } | null;
  cover: string | null;
  comments: number;
  minutes: number;
};

const TZ = "Africa/Douala";
export const datePart = (iso: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, ...o }).format(new Date(iso));
export const commentsLabel = (n: number) => (n === 0 ? "0 commentaire" : n === 1 ? "1 commentaire" : `${n} commentaires`);

/**
 * Ligne d'article reprenant la mise en page de l'ancien blog :
 * bloc 1 texte | bloc 2 date / catégorie / commentaires / mots-clés | bloc 3 illustration.
 * `body` remplace l'extrait (page article), `aside` s'affiche sous l'illustration.
 */
export function ArticleRow({
  post,
  body,
  footer,
  aside,
  headingLevel = 2,
}: {
  post: BlogItem;
  body?: React.ReactNode;
  footer?: React.ReactNode;
  aside?: React.ReactNode;
  headingLevel?: 1 | 2;
}) {
  const href = `/blog/${post.slug}`;
  const H = `h${headingLevel}` as const;

  return (
    <article className="blog-row reveal group/row grid gap-4 rounded-xl border border-transparent p-3 transition duration-300 hover:border-navy/80 md:grid-cols-[minmax(0,6fr)_minmax(9rem,2fr)_minmax(0,4fr)] md:gap-0 md:p-4">
      {/* BLOC 1 — texte */}
      <div className="flex flex-col md:border-r md:border-navy md:pr-5">
        <H className="border-b border-navy px-1 pb-3 text-center text-[23px] leading-snug font-bold text-balance [font-variant:small-caps]">
          {body ? (
            <span className="text-white">
              <span className="font-mono text-base text-brand">{post.id}#</span> {post.title}
            </span>
          ) : (
            <Link href={href} className="text-white transition-colors hover:text-brand-strong">
              <span className="font-mono text-base text-brand">{post.id}#</span> {post.title}
            </Link>
          )}
        </H>
        {body ?? (
          <>
            <p className="mt-4 line-clamp-5 px-4 text-justify leading-[1.55em] text-[#bbb]">{post.excerpt}</p>
            <p className="mt-auto flex items-center justify-between gap-3 px-4 pt-4">
              <span className="font-mono text-[11px] text-muted">{post.minutes} min de lecture</span>
              <Link
                href={href}
                tabIndex={-1}
                className="inline-flex items-center gap-1.5 text-lg text-[#8a8a8a] [font-variant:small-caps] transition-all hover:gap-2.5 hover:text-brand-strong"
              >
                Lire la suite <span aria-hidden>→</span>
              </Link>
            </p>
          </>
        )}
        {footer}
      </div>

      {/* BLOC 2 — méta (« papou ») */}
      <div className="blog-meta flex flex-col gap-2.5 rounded-lg border border-navy bg-[#2f2f2e]/90 p-4 md:mx-3 md:min-h-60">
        {post.published_at && (
          <time dateTime={post.published_at} className="flex items-end gap-2 text-[#c9c9c9]">
            <span className="text-gradient text-4xl leading-none font-bold">{datePart(post.published_at, { day: "2-digit" })}</span>
            <span className="pb-0.5 text-[11px] leading-[12px] uppercase">
              {datePart(post.published_at, { month: "short" }).replace(".", "")}
              <br />
              {datePart(post.published_at, { year: "numeric" })}
            </span>
            <span className="ml-auto pb-0.5 font-mono text-xs text-[#5d5d5d]">{datePart(post.published_at, { hour: "2-digit", minute: "2-digit" })}</span>
          </time>
        )}
        <div className="rule-gradient opacity-40" />
        {post.category && (
          <Link
            href={`/blog/categorie/${post.category.slug}`}
            title={`Aller à la catégorie ${post.category.name}`}
            className="w-fit max-w-full truncate rounded-full border border-navy bg-surface-2/70 px-2 py-0.5 text-xs text-brand-strong transition hover:border-brand"
          >
            {post.category.name}
          </Link>
        )}
        <Link href={`${href}#commentaires`} className="truncate text-xs text-[#959595] transition-colors hover:text-brand-strong">
          💬 {commentsLabel(post.comments)}
        </Link>
        {post.keywords.length > 0 && (
          <div className="text-[11px] text-[#5d5d5d]">
            <span>Mots-clés :</span>
            <ul className="mt-1 flex flex-wrap gap-x-2 gap-y-0.5">
              {post.keywords.map((k) => (
                <li key={k}>
                  <Link href={`/blog?q=${encodeURIComponent(k)}`} className="text-[#7a7a7a] transition-colors hover:text-brand-strong">
                    #{k}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* BLOC 3 — illustration */}
      <div className="min-w-0 md:pl-2">
        {post.cover ? (
          <Link
            href={href}
            tabIndex={-1}
            className="relative block aspect-[16/10] overflow-hidden rounded-lg border border-navy transition duration-300 hover:border-brand hover:shadow-[0_0_30px_-6px_rgb(36_135_199/0.7)] md:aspect-auto md:h-full md:min-h-60"
          >
            <Image
              src={post.cover}
              alt={post.title}
              title={post.title}
              fill
              sizes="(min-width: 768px) 30vw, 100vw"
              className="object-cover transition duration-700 ease-[var(--ease-out)] group-hover/row:scale-105"
            />
          </Link>
        ) : (
          !aside && (
            <div aria-hidden className="bg-grid hidden h-full min-h-60 place-items-center rounded-lg border border-navy font-mono text-3xl text-brand/40 md:grid">
              {"</>"}
            </div>
          )
        )}
        {aside}
      </div>
    </article>
  );
}

/** Grande carte « À la une » pour le dernier article. */
export function FeaturedArticle({ post }: { post: BlogItem }) {
  const href = `/blog/${post.slug}`;
  return (
    <article className="card card-hover spot reveal group relative mb-8 grid overflow-hidden md:grid-cols-[1.15fr_1fr]">
      <div className="relative aspect-[16/10] overflow-hidden bg-surface-2 md:aspect-auto md:min-h-80">
        {post.cover ? (
          <Image src={post.cover} alt="" fill priority sizes="(min-width: 768px) 45vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
        ) : (
          <div className="bg-grid grid h-full place-items-center font-mono text-5xl text-brand/40">{"</>"}</div>
        )}
        <span className="chip absolute top-4 left-4 backdrop-blur">★ À la une</span>
      </div>
      <div className="flex flex-col p-7 md:p-9">
        <p className="font-mono text-[11px] tracking-wider text-muted uppercase">
          {post.category && <span className="text-brand-strong">{post.category.name} · </span>}
          {post.published_at && datePart(post.published_at, { dateStyle: "long" })} · {post.minutes} min
        </p>
        <h2 className="title-caps mt-3 text-3xl text-balance">
          <Link href={href} className="after:absolute after:inset-0 after:z-10">
            {post.title}
          </Link>
        </h2>
        {post.excerpt && <p className="mt-4 line-clamp-4 text-[#bbb]">{post.excerpt}</p>}
        <div className="mt-auto flex items-center justify-between gap-3 pt-6">
          <span className="text-xs text-muted">{commentsLabel(post.comments)}</span>
          <span className="btn-primary">Lire l&apos;article →</span>
        </div>
      </div>
    </article>
  );
}
