import Link from "next/link";

const TABS = [
  { href: "/admin/cv", label: "Profil, formation & certifications" },
  { href: "/admin/cv/experiences", label: "Expériences & missions" },
  { href: "/admin/cv/competences", label: "Compétences" },
] as const;

export function CvTabs({ current }: { current: (typeof TABS)[number]["href"] }) {
  return (
    <nav aria-label="Sections du CV" className="mb-6 flex flex-wrap gap-2">
      {TABS.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.href === current ? "page" : undefined}
          className="rounded-full border border-border px-3 py-1.5 text-sm text-muted hover:text-text aria-[current=page]:border-brand aria-[current=page]:bg-brand-soft aria-[current=page]:text-brand"
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}

/** Affiché tant que la migration 20261204000000_cv.sql n'a pas été exécutée. */
export function MissingTables({ error, migration = "20261204000000_cv.sql" }: { error: string; migration?: string }) {
  return (
    <div className="card border-danger/40 p-5 text-sm">
      <p className="font-semibold">Les tables nécessaires n&apos;existent pas encore.</p>
      <ol className="mt-3 list-decimal space-y-1 pl-5 text-muted">
        <li>
          Dans Supabase → <em>SQL Editor</em>, exécutez le contenu de <code>supabase/migrations/{migration}</code>.
        </li>
        {migration.endsWith("_cv.sql") && (
          <li>
            Puis, sur votre poste : <code>npm run seed:cv</code> pour y copier le contenu actuel du CV.
          </li>
        )}
      </ol>
      <p className="mt-3 font-mono text-xs text-muted">{error}</p>
    </div>
  );
}

export const joinList = (v: string[] | null | undefined) => (v ?? []).join(", ");
