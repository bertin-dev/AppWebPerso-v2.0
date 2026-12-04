import type { Testimonial } from "@/lib/types";
import { IconQuote } from "./icons";

export function Stars({ rating, className = "" }: { rating: number; className?: string }) {
  return (
    <span className={`inline-flex gap-0.5 text-[#f5b301] ${className}`} role="img" aria-label={`Note : ${rating} sur 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} aria-hidden className={n <= rating ? "" : "text-[#555]"}>
          ★
        </span>
      ))}
    </span>
  );
}

export function TestimonialCard({ t, className = "", style }: { t: Testimonial; className?: string; style?: React.CSSProperties }) {
  const initials = t.author
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <figure className={`card relative flex flex-col p-6 ${className}`} style={style}>
      <IconQuote aria-hidden className="absolute top-5 right-5 size-8 text-brand/20" />
      <Stars rating={t.rating} />
      <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-text/85">« {t.content} »</blockquote>
      <figcaption className="mt-5 flex items-center gap-3">
        <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-[image:var(--gradient-brand)] font-bold text-white">
          {initials}
        </span>
        <span className="min-w-0">
          <span className="block font-semibold text-white">{t.author}</span>
          <span className="block truncate text-xs text-muted">{[t.role, t.company].filter(Boolean).join(" · ")}</span>
          {t.project && <span className="block truncate text-xs text-brand-strong">Projet : {t.project}</span>}
        </span>
      </figcaption>
    </figure>
  );
}
