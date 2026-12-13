"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Tableau de bord" },
  { href: "/admin/projets", label: "Projets" },
  { href: "/admin/articles", label: "Articles" },
  { href: "/admin/commentaires", label: "Commentaires" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/devis", label: "Demandes de devis" },
  { href: "/admin/cv", label: "CV & compétences" },
  { href: "/admin/temoignages", label: "Témoignages" },
  { href: "/admin/accueil", label: "Accueil & à propos" },
  { href: "/admin/catalogue", label: "Services & catalogue" },
  { href: "/admin/tarifs", label: "Formules & tarifs" },
  { href: "/admin/cartes", label: "Cartes de visite" },
  { href: "/admin/newsletter", label: "Newsletter" },
  { href: "/admin/compte", label: "Mon compte" },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Administration">
      <ul className="flex gap-1 overflow-x-auto lg:grid lg:overflow-visible">
        {LINKS.map((l) => {
          const active = l.href === "/admin" ? pathname === "/admin" : pathname.startsWith(l.href);
          return (
            <li key={l.href} className="shrink-0">
              <Link
                href={l.href}
                aria-current={active ? "page" : undefined}
                className="block rounded-md px-3 py-2 text-sm text-muted hover:bg-surface-2 hover:text-text aria-[current=page]:bg-brand-soft aria-[current=page]:font-medium aria-[current=page]:text-brand"
              >
                {l.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
