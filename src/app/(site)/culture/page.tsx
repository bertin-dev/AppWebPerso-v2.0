import type { Metadata } from "next";
import Image from "next/image";
import culture from "@/content/culture.json";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = {
  title: "Culture",
  description: "Musique, séries, jeux vidéo, émissions TV et sport : ce qui m'inspire en dehors du code.",
};

export default function CulturePage() {
  return (
    <>
      <PageHeader eyebrow="Culture" title="En dehors du code">
        Musique, séries, jeux vidéo, émissions TV et sport : un aperçu de ce qui m&apos;inspire.
      </PageHeader>
      <div className="container-page py-12">
        <nav aria-label="Catégories" className="mb-10 flex flex-wrap gap-2">
          {culture.map((c) => (
            <a key={c.slug} href={`#${c.slug}`} className="btn-secondary">
              {c.label} <span className="text-muted">({c.items.length})</span>
            </a>
          ))}
        </nav>
        <div className="grid gap-16">
          {culture.map((c) => (
            <section key={c.slug} id={c.slug} className="scroll-mt-24">
              <h2 className="text-2xl font-bold tracking-tight">{c.label}</h2>
              <ul className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
                {c.items.map((item) => (
                  <li key={item.src}>
                    <figure>
                      <div className="relative aspect-square overflow-hidden rounded-lg bg-surface-2">
                        <Image src={item.src} alt={item.name} fill sizes="(min-width: 768px) 16vw, 33vw" className="object-cover" />
                      </div>
                      <figcaption className="mt-1 truncate text-xs text-muted" title={item.name}>
                        {item.name}
                      </figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
