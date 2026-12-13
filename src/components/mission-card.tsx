import type { MissionDetail } from "@/content/profile";
import Link from "next/link";
import { siAndroid, siApple } from "simple-icons";
import { site } from "@/lib/site";
import { missionPath } from "@/lib/slug";
import { ShareButtons } from "./share-buttons";
import { IconArrowUpRight, IconCheck, IconGlobe, IconMapPin } from "./icons";

const BrandIcon = ({ path }: { path: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-3.5">
    <path d={path} />
  </svg>
);

/** Un bouton par plateforme renseignée : Web, Android, iOS (dans cet ordre). */
function storeLinks(m: MissionDetail) {
  const host = (u: string) => {
    try {
      return new URL(u).hostname.replace(/^www\./, "");
    } catch {
      return u;
    }
  };
  return [
    m.url && { href: m.url, label: "Web", title: host(m.url), icon: <IconGlobe className="size-3.5" /> },
    m.androidUrl && { href: m.androidUrl, label: "Android", title: "Android", icon: <BrandIcon path={siAndroid.path} /> },
    m.iosUrl && { href: m.iosUrl, label: "iOS", title: "iOS", icon: <BrandIcon path={siApple.path} /> },
  ].filter(Boolean) as { href: string; label: string; title: string; icon: React.ReactNode }[];
}

/** Fiche projet issue du CV : rôle, réalisations (dépliables), résultat, technologies et lien. */
export function MissionCard({
  m,
  compact = false,
  standalone = false,
  className = "",
  style,
}: {
  m: MissionDetail;
  compact?: boolean;
  /** Sur la page de la mission elle-même : pas de lien vers soi, réalisations dépliées. */
  standalone?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const path = missionPath(m.name);
  const links = storeLinks(m);
  const meta = [m.location, m.platforms?.join(" / ")].filter(Boolean).join(" · ");
  return (
    <article className={`flex flex-col ${className}`} style={style}>
      <div className="flex items-start justify-between gap-3">
        <h3 className={compact ? "font-bold text-white [font-variant:small-caps]" : "title-caps text-xl"}>
          {standalone ? (
            m.name
          ) : (
            <Link href={path} className="transition hover:text-brand-strong">
              {m.name}
            </Link>
          )}
        </h3>
        {m.period && <span className="shrink-0 font-mono text-[11px] text-muted">{m.period}</span>}
      </div>
      {meta && (
        <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted">
          {m.location && <IconMapPin className="size-3.5 text-brand" />} {meta}
        </p>
      )}
      {m.role && <p className="mt-1 text-xs text-brand-strong">{m.role}</p>}
      {m.badge && <p className="mt-3 w-fit rounded-full border border-[#ff7900]/40 bg-[#ff7900]/10 px-2.5 py-0.5 text-xs text-[#ffb067]">🏆 {m.badge}</p>}
      <p className="mt-3 text-sm text-text/80">{m.text}</p>

      {m.achievements && m.achievements.length > 0 && (
        <details className="group/d mt-3 text-sm" open={standalone}>
          <summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 text-xs text-brand transition hover:text-brand-strong [&::-webkit-details-marker]:hidden">
            <span aria-hidden className="transition group-open/d:rotate-90">›</span>
            Réalisations ({m.achievements.length})
          </summary>
          <ul className="mt-2 grid gap-1.5">
            {m.achievements.map((a) => (
              <li key={a} className="flex gap-2 text-text/75">
                <IconCheck className="mt-0.5 size-3.5 shrink-0 text-success" />
                {a}
              </li>
            ))}
          </ul>
        </details>
      )}
      {m.outcome && <p className="mt-3 border-l-2 border-success/60 pl-2 text-xs text-text/70">{m.outcome}</p>}

      <div className="mt-auto pt-4">
        <ul className="flex flex-wrap gap-1.5" aria-label="Technologies">
          {m.stack.map((t) => (
            <li key={t} className="rounded-md border border-navy bg-black/25 px-2 py-0.5 font-mono text-[11px] text-brand-strong">
              {t}
            </li>
          ))}
        </ul>
        {links.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Liens">
            {links.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={l.label === "Web" ? l.title : `${m.name} sur ${l.label}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand/5 px-2.5 py-1 text-xs text-brand transition hover:border-brand/60 hover:text-brand-strong"
                >
                  {l.icon}
                  {l.label === "Web" ? l.title : l.label}
                  <IconArrowUpRight className="size-3" />
                </a>
              </li>
            ))}
          </ul>
        )}
        {!standalone && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-navy/50 pt-3">
            <Link href={path} className="inline-flex items-center gap-1 text-xs text-muted transition hover:text-white">
              Voir la fiche <IconArrowUpRight className="size-3" />
            </Link>
            <ShareButtons variant="menu" url={`${site.url}${path}`} title={m.name} text={m.text} />
          </div>
        )}
      </div>
    </article>
  );
}
