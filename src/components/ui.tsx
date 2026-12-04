import Image from "next/image";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { mediaUrl } from "@/lib/supabase/env";
import type { Post } from "@/lib/types";
import { IconArrowUpRight } from "./icons";

export { ProjectCard, projectImageTransition, techList } from "./project-card";

/** En-tête de page : grille technique, halo, titre en petites capitales. */
export function PageHeader({
  eyebrow,
  title,
  children,
  aside,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  children?: React.ReactNode;
  aside?: React.ReactNode;
}) {
  return (
    <header className="bg-grid relative overflow-hidden border-b border-navy/70">
      <div aria-hidden className="absolute -top-40 left-1/3 h-80 w-[40rem] rounded-full bg-brand/15 blur-3xl" />
      <div className="container-page relative grid items-end gap-8 py-16 sm:py-24 lg:grid-cols-[1fr_auto]">
        <div>
          {eyebrow && (
            <p className="eyebrow animate-in" style={{ "--i": 0 } as React.CSSProperties}>
              {eyebrow}
            </p>
          )}
          <h1 className="title-caps animate-in mt-4 text-4xl text-balance sm:text-6xl" style={{ "--i": 1 } as React.CSSProperties}>
            {title}
          </h1>
          {children && (
            <div className="animate-in mt-5 max-w-2xl text-lg text-muted" style={{ "--i": 2 } as React.CSSProperties}>
              {children}
            </div>
          )}
        </div>
        {aside && (
          <div className="animate-in" style={{ "--i": 3 } as React.CSSProperties}>
            {aside}
          </div>
        )}
      </div>
      <div className="rule-gradient" />
    </header>
  );
}

/** Titre de section avec sur-titre et lien optionnel. */
export function SectionHeading({
  eyebrow,
  title,
  children,
  action,
}: {
  eyebrow: string;
  title: React.ReactNode;
  children?: React.ReactNode;
  action?: { href: string; label: string };
}) {
  return (
    <div className="reveal flex flex-wrap items-end justify-between gap-6">
      <div className="max-w-2xl">
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="title-caps mt-3 text-3xl text-balance sm:text-4xl">{title}</h2>
        {children && <p className="mt-3 text-muted">{children}</p>}
      </div>
      {action && (
        <Link href={action.href} className="btn-secondary">
          {action.label} <IconArrowUpRight className="size-4" />
        </Link>
      )}
    </div>
  );
}

/** Rendu Markdown sûr (pas de HTML brut). */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-content">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => (
            <a href={href} {...(href?.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              {children}
            </a>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}

export function formatDate(iso: string | null | undefined, opts: Intl.DateTimeFormatOptions = { dateStyle: "long" }) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", ...opts }).format(new Date(iso));
}

export function PostCard({ post }: { post: Post }) {
  const cover = mediaUrl(post.cover_path);
  return (
    <article className="card card-hover spot group relative flex h-full flex-col overflow-hidden">
      {cover && (
        <div className="relative aspect-[16/9] overflow-hidden bg-surface-2">
          <Image src={cover} alt="" fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover transition duration-700 group-hover:scale-[1.06]" />
        </div>
      )}
      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="font-mono text-[11px] tracking-wider text-muted uppercase">
          {post.post_categories?.name && <span className="text-brand-strong">{post.post_categories.name} · </span>}
          <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at, { dateStyle: "medium" })}</time>
        </p>
        <h3 className="text-lg font-bold text-white [font-variant:small-caps]">
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 after:z-10">
            {post.title}
          </Link>
        </h3>
        {post.excerpt && <p className="line-clamp-3 text-sm text-muted">{post.excerpt}</p>}
        <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm text-brand transition group-hover:gap-2 group-hover:text-brand-strong">
          Lire l&apos;article <IconArrowUpRight className="size-4" />
        </span>
      </div>
    </article>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return <p className="card p-10 text-center text-muted">{children}</p>;
}
