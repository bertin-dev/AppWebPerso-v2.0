import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Image from "next/image";
import culture from "@/content/culture.json";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = pageMetadata("/culture", {
  title: "Culture",
  description: "Musique, séries, jeux vidéo, émissions TV et sport : ce qui m'inspire en dehors du code.",
});

export default function CulturePage() {
  return (
    <>
      <PageHeader
        eyebrow="Culture"
        title={
          <>
            En dehors du <span className="text-gradient">code</span>
          </>
        }
      >
        Musique, séries, jeux vidéo, émissions TV et sport : un aperçu de ce qui m&apos;inspire.
      </PageHeader>

      <nav aria-label="Catégories" className="sticky top-16 z-30 border-b border-navy/60 bg-[var(--glass-strong)] backdrop-blur-xl">
        <ul className="container-page flex flex-wrap justify-center gap-2 py-3">
          {culture.map((c) => (
            <li key={c.slug}>
              <a
                href={`#${c.slug}`}
                className="inline-flex items-center gap-2 rounded-full border border-navy bg-black/20 px-4 py-1.5 text-sm text-muted transition hover:border-brand/60 hover:text-white"
              >
                {c.label} <span className="font-mono text-xs text-brand">{c.items.length}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="container-page grid gap-16 py-16">
        {culture.map((c) => (
          <section key={c.slug} id={c.slug} className="scroll-mt-32">
            <div className="reveal flex items-baseline justify-between gap-4">
              <h2 className="title-caps text-3xl">{c.label}</h2>
              <span className="font-mono text-xs text-muted">{c.items.length} éléments</span>
            </div>
            <div className="rule-gradient mt-3" />
            <ul className="reveal-stagger mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-8">
              {c.items.map((item) => (
                <li key={item.src}>
                  <figure className="group relative aspect-square overflow-hidden rounded-xl border border-navy/80 bg-surface-2 transition duration-300 hover:-translate-y-1 hover:border-brand/70 hover:shadow-[0_12px_30px_-12px_rgb(36_135_199/0.6)]">
                    <Image
                      src={item.src}
                      alt={item.name}
                      fill
                      sizes="(min-width: 1280px) 12vw, (min-width: 768px) 16vw, (min-width: 640px) 25vw, 33vw"
                      className="object-cover transition duration-700 ease-[var(--ease-out)] group-hover:scale-110"
                    />
                    <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent px-2 pt-8 pb-2 text-xs font-medium text-white capitalize opacity-0 transition duration-300 group-hover:opacity-100 group-focus-within:opacity-100">
                      {item.name}
                    </figcaption>
                  </figure>
                  <p className="mt-1.5 truncate text-center text-xs text-muted capitalize sm:hidden" aria-hidden>
                    {item.name}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
