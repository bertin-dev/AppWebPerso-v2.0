import Image from "next/image";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { mediaUrl } from "@/lib/supabase/env";
import { PLATFORMS } from "@/lib/site";
import type { Post, Project } from "@/lib/types";

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: React.ReactNode }) {
  return (
    <header className="border-b border-border bg-surface">
      <div className="container-page py-14 sm:py-20">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-balance sm:text-5xl">{title}</h1>
        {children && <div className="mt-4 max-w-2xl text-lg text-muted">{children}</div>}
      </div>
    </header>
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

export function ProjectCard({ project }: { project: Project }) {
  const cover = mediaUrl(project.project_images?.[0]?.path);
  return (
    <article className="card group relative flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative aspect-[16/10] bg-surface-2">
        {cover ? (
          <Image
            src={cover}
            alt={project.project_images?.[0]?.alt ?? project.title}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover object-top"
          />
        ) : (
          <div className="grid h-full place-items-center text-4xl text-muted" aria-hidden>
            {"</>"}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap gap-2">
          <span className="chip">{PLATFORMS[project.platform].short}</span>
          <span className="chip bg-surface-2 text-muted">{project.kind === "freelance" ? "Freelance" : "Entreprise"}</span>
        </div>
        <h3 className="text-lg font-semibold">
          <Link href={`/portfolio/${project.slug}`} className="after:absolute after:inset-0">
            {project.title}
          </Link>
        </h3>
        <p className="text-sm text-muted">
          {[project.company, project.city, project.started_on?.slice(0, 4)].filter(Boolean).join(" · ")}
        </p>
        {project.languages && <p className="mt-auto text-xs text-muted">{project.languages}</p>}
      </div>
    </article>
  );
}

export function PostCard({ post }: { post: Post }) {
  const cover = mediaUrl(post.cover_path);
  return (
    <article className="card relative flex flex-col overflow-hidden transition hover:shadow-lg">
      {cover && (
        <div className="relative aspect-[16/9] bg-surface-2">
          <Image src={cover} alt="" fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" />
        </div>
      )}
      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="text-xs text-muted">
          {post.post_categories?.name && <span className="font-medium text-accent">{post.post_categories.name} · </span>}
          <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at)}</time>
        </p>
        <h3 className="text-lg font-semibold">
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
        {post.excerpt && <p className="line-clamp-3 text-sm text-muted">{post.excerpt}</p>}
      </div>
    </article>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return <p className="card p-8 text-center text-muted">{children}</p>;
}
