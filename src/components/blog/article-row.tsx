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
};

const TZ = "Africa/Douala";
const part = (iso: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, ...o }).format(new Date(iso));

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
  const comments = post.comments === 0 ? "0 commentaire" : post.comments === 1 ? "Un commentaire" : `${post.comments} commentaires`;

  return (
    <article className="blog-row grid gap-4 py-5 md:grid-cols-[minmax(0,6fr)_minmax(8.5rem,2fr)_minmax(0,4fr)] md:gap-0">
      {/* BLOC 1 */}
      <div className="md:border-r md:border-navy md:pr-4">
        <H className="border-b border-navy px-1 pb-2.5 text-center text-[23px] font-bold [font-variant:small-caps]">
          {body ? (
            <span className="text-white">
              {post.id}# {post.title}
            </span>
          ) : (
            <Link href={href} className="text-white transition-colors hover:text-brand-strong">
              {post.id}# {post.title}
            </Link>
          )}
        </H>
        {body ?? (
          <>
            <p className="mt-3 px-4 text-justify leading-[1.4em] text-[#bbb]">{post.excerpt}</p>
            <p className="mt-1 text-right">
              <Link href={href} tabIndex={-1} className="text-lg text-[#767676] [font-variant:small-caps] transition-colors hover:text-brand-strong">
                Lire la suite
              </Link>
            </p>
          </>
        )}
        {footer}
      </div>

      {/* BLOC 2 */}
      <div className="blog-meta flex flex-col gap-2 border border-navy bg-[#2f2f2e] p-3 md:min-h-60">
        {post.published_at && (
          <time dateTime={post.published_at} className="flex items-baseline gap-2 text-[#c9c9c9]">
            <span className="text-2xl leading-none">{part(post.published_at, { day: "2-digit" })}</span>
            <span className="text-[11px] leading-[11px] uppercase">
              {part(post.published_at, { month: "short" }).replace(".", "")}
              <br />
              {part(post.published_at, { year: "numeric" })}
            </span>
            <span className="ml-auto text-sm text-[#4d4d4d]">{part(post.published_at, { hour: "2-digit", minute: "2-digit" })}</span>
          </time>
        )}
        {post.category && (
          <Link
            href={`/blog/categorie/${post.category.slug}`}
            title={`Aller à la catégorie ${post.category.name}`}
            className="truncate text-xs text-[#959595] transition-colors hover:text-brand-strong"
          >
            {post.category.name}
          </Link>
        )}
        <Link href={`${href}#commentaires`} className="truncate text-xs text-[#959595] transition-colors hover:text-brand-strong">
          {comments}
        </Link>
        {post.keywords.length > 0 && (
          <div className="text-[11px] text-[#4b4b4b]">
            <span>Mots-clés :</span>
            <ul className="mt-0.5">
              {post.keywords.map((k) => (
                <li key={k}>
                  <Link href={`/blog?q=${encodeURIComponent(k)}`} className="text-[#666] transition-colors hover:text-brand-strong">
                    #{k}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* BLOC 3 */}
      <div className="min-w-0 md:pl-4">
        {post.cover && (
          <Link href={href} tabIndex={-1} className="relative block aspect-[4/3] overflow-hidden border border-navy">
            <Image src={post.cover} alt={post.title} title={post.title} fill sizes="(min-width: 768px) 30vw, 100vw" className="object-cover" />
          </Link>
        )}
        {aside}
      </div>
    </article>
  );
}
