import { cacheLife } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { getAgenda, getMedia, getOngoingProjects, getPosts, getProjects } from "@/lib/data";
import { PLATFORMS, site } from "@/lib/site";
import { mediaUrl } from "@/lib/supabase/env";
import { formatDate, PostCard, ProjectCard } from "@/components/ui";

const SERVICES_INTRO: Record<keyof typeof PLATFORMS, string> = {
  web: "Sites vitrines, plateformes métier et applications web sur mesure, rapides et bien référencées.",
  mobile: "Applications Android natives et multiplateformes, y compris paiement NFC et services connectés.",
  windows: "Logiciels de gestion et progiciels (paie, RH, stock, caisse) pour les entreprises.",
};

export default async function HomePage() {
  "use cache";
  cacheLife("days");
  const [media, projects, posts, agenda, ongoing] = await Promise.all([
    getMedia("home"),
    getProjects(),
    getPosts(),
    getAgenda(),
    getOngoingProjects(),
  ]);
  const hero = media.find((m) => m.placement === "hero");
  const highlights = media.filter((m) => m.placement === "top");
  const quotes = media.filter((m) => m.placement === "bottom");
  const values = media.filter((m) => m.placement === "footer");
  const firstYear = Math.min(...projects.map((p) => Number(p.started_on?.slice(0, 4))).filter(Boolean), 2014);

  return (
    <>
      {/* ------------------------------------------------------------ Hero */}
      <section className="border-b border-border bg-surface">
        <div className="container-page grid items-center gap-10 py-16 md:grid-cols-[1.2fr_1fr] md:py-24">
          <div>
            <p className="eyebrow">Consultant développeur · {site.location}</p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-balance sm:text-6xl">
              Vous cherchez un développeur qui va <span className="text-brand">de l&apos;analyse au déploiement</span>&nbsp;?
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted">
              Geek de l&apos;informatique depuis l&apos;âge de 17 ans, je conçois des applications web, mobiles et Windows
              pour les entreprises : audit &amp; conseil, transfert de compétences, analyse, conception, implémentation et déploiement.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/services" className="btn-primary px-5 py-2.5">
                Demander un devis
              </Link>
              <Link href="/portfolio" className="btn-secondary px-5 py-2.5">
                Voir mes réalisations
              </Link>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4">
              {[
                [`${projects.length || 12}+`, "projets livrés"],
                [`${new Date().getUTCFullYear() - firstYear}+`, "années d'expérience"],
                ["3", "plateformes"],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="sr-only">{label}</dt>
                  <dd className="text-3xl font-bold text-brand">{value}</dd>
                  <dd className="text-xs text-muted">{label}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-surface-2 shadow-xl">
            <Image
              src={mediaUrl(hero?.path) ?? "/img/bertin-mounok.png"}
              alt={hero?.title ?? "Bertin Mounok"}
              fill
              priority
              sizes="(min-width: 768px) 40vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- Services */}
      <section className="container-page py-16">
        <p className="eyebrow">Services</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight">Créateur de valeur pour les entreprises</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {Object.entries(PLATFORMS).map(([key, p]) => (
            <Link key={key} href={`/services/${key}`} className="card group p-6 transition hover:border-brand">
              <h3 className="text-lg font-semibold group-hover:text-brand">{p.label}</h3>
              <p className="mt-2 text-sm text-muted">{SERVICES_INTRO[key as keyof typeof PLATFORMS]}</p>
              <p className="mt-4 text-sm font-medium text-brand">Composer mon devis →</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ----------------------------------------------------- Points forts */}
      {highlights.length > 0 && (
        <section className="container-page pb-16">
          <div className="grid gap-4 md:grid-cols-3">
            {highlights.map((m) => {
              const [title, ...rest] = (m.description ?? "").split(/\.-|-(?=[A-Z])/);
              return (
                <figure key={m.id} className="card overflow-hidden">
                  <div className="relative aspect-[16/10]">
                    <Image src={mediaUrl(m.path)!} alt={m.title ?? ""} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
                  </div>
                  <figcaption className="p-5">
                    <p className="font-semibold">{title || m.title}</p>
                    {rest.length > 0 && <p className="mt-1 text-sm text-muted">{rest.join(". ").replace(/^\.?\s*/, "")}</p>}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </section>
      )}

      {/* ------------------------------------------------------ Réalisations */}
      {projects.length > 0 && (
        <section className="border-y border-border bg-surface py-16">
          <div className="container-page">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Portfolio</p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight">Réalisations récentes</h2>
              </div>
              <Link href="/portfolio" className="btn-secondary">
                Tout le portfolio →
              </Link>
            </div>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {projects.slice(0, 6).map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------------------------------------------- En ce moment / agenda */}
      {(ongoing.length > 0 || agenda.length > 0) && (
        <section className="container-page grid gap-6 py-16 md:grid-cols-2">
          {ongoing.length > 0 && (
            <div className="card p-6">
              <h2 className="text-xl font-semibold">En ce moment</h2>
              <ul className="mt-4 grid gap-4">
                {ongoing.map((o) => (
                  <li key={o.id}>
                    <p className="font-medium">{o.title}</p>
                    <p className="text-sm text-muted">{o.description}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {agenda.length > 0 && (
            <div className="card p-6">
              <h2 className="text-xl font-semibold">Agenda</h2>
              <ul className="mt-4 grid gap-3">
                {agenda.map((a) => (
                  <li key={a.id} className="flex items-baseline justify-between gap-4 border-b border-border pb-3 last:border-0">
                    <span className="font-medium">{a.label}</span>
                    <span className="shrink-0 text-xs text-muted">
                      {formatDate(a.starts_at, { dateStyle: "medium" })} → {formatDate(a.ends_at, { dateStyle: "medium" })}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* ---------------------------------------------------------- Citations */}
      {quotes.length > 0 && (
        <section className="container-page pb-16">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {quotes.map((q) => (
              <blockquote key={q.id} className="card p-5">
                <p className="text-sm italic">« {q.description} »</p>
                <footer className="mt-3 text-xs font-semibold text-muted capitalize">— {q.title}</footer>
              </blockquote>
            ))}
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------ Valeurs */}
      {values.length > 0 && (
        <section className="border-y border-border bg-surface py-16">
          <div className="container-page grid gap-6 md:grid-cols-3">
            {values.map((v) => (
              <div key={v.id}>
                <div className="relative aspect-[16/9] overflow-hidden rounded-xl">
                  <Image src={mediaUrl(v.path)!} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
                </div>
                <h3 className="mt-4 font-semibold capitalize">{v.title}</h3>
                <p className="mt-1 text-sm text-muted">{v.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* --------------------------------------------------------------- Blog */}
      {posts.length > 0 && (
        <section className="container-page py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Blog</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight">Derniers articles</h2>
            </div>
            <Link href="/blog" className="btn-secondary">
              Tous les articles →
            </Link>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {posts.slice(0, 3).map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
