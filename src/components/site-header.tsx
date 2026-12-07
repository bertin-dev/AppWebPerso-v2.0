"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, ViewTransition } from "react";
import { site } from "@/lib/site";
import { IconMenu, IconX } from "./icons";

export function SiteHeader({ search }: { search?: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  // Menu ouvert : on bloque le défilement de la page et on le ferme avec Échap
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Fermeture lors d'un changement de page (liens, retour arrière…)
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  return (
    <>
      <header
        className="site-header sticky top-0 z-50 border-b border-navy/70 bg-[var(--glass-strong)] shadow-[0_10px_30px_-20px_rgb(0_0_0/0.9)] backdrop-blur-xl"
        style={{ viewTransitionName: "site-header" }}
      >
        <div className="container-page flex h-16 items-center gap-4">
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-3"
            onClick={() => setOpen(false)}
            aria-label={`${site.name} — accueil`}
          >
            <span className="ring-glow rounded-lg">
              <Image src="/img/bertin-mounok.png" alt="" width={40} height={45} priority className="h-10 w-auto rounded-lg bg-surface-2" />
            </span>
            <span className="leading-tight">
              <span className="block font-bold text-white [font-variant:small-caps]">{site.name}</span>
              <span className="block font-mono text-[10px] tracking-widest text-brand-strong/80">bertin.dev</span>
            </span>
          </Link>

          <nav aria-label="Navigation principale" className="ml-auto hidden xl:block">
            <ul className="flex items-center">
              {site.nav.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className="relative block px-3 py-2 text-sm text-muted transition-colors hover:text-white aria-[current=page]:text-white"
                    >
                      {item.label}
                      {active && (
                        <ViewTransition name="nav-indicator" share="nav-indicator">
                          <span
                            aria-hidden
                            className="absolute inset-x-3 -bottom-[13px] h-0.5 rounded-full bg-[image:var(--gradient-brand)] shadow-[0_0_12px_rgb(36_135_199/0.9)]"
                          />
                        </ViewTransition>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-2 xl:ml-4">
            {search}
            <Link href="/services" className="btn-primary hidden px-3 py-1.5 text-xs sm:inline-flex">
              Devis gratuit
            </Link>
            <button
              type="button"
              className="btn-ghost size-9 p-0 xl:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen((v) => !v)}
            >
              <span className="sr-only">{open ? "Fermer le menu" : "Ouvrir le menu"}</span>
              {open ? <IconX className="size-5" /> : <IconMenu className="size-5" />}
            </button>
          </div>
        </div>
      </header>

      {/*
        Le menu est HORS du <header> : le flou d'arrière-plan (backdrop-filter) de l'en-tête
        ferait de celui-ci le repère des éléments « fixed », et le menu aurait une hauteur nulle.
      */}
      {open && (
        <nav
          id="mobile-nav"
          aria-label="Navigation mobile"
          className="fixed inset-x-0 top-16 bottom-0 z-[55] overflow-y-auto border-t border-navy bg-[var(--glass-strong)] backdrop-blur-2xl xl:hidden"
        >
          <ul className="container-page grid gap-1 py-6">
            {site.nav.map((item, i) => (
              <li key={item.href} className="animate-in" style={{ "--i": i } as React.CSSProperties}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="flex items-center justify-between border-b border-navy/60 py-4 text-2xl text-muted [font-variant:small-caps] aria-[current=page]:text-white"
                >
                  {item.label}
                  <span className="font-mono text-xs text-brand">0{i + 1}</span>
                </Link>
              </li>
            ))}
            <li className="animate-in mt-6" style={{ "--i": site.nav.length } as React.CSSProperties}>
              <Link href="/services" onClick={() => setOpen(false)} className="btn-primary w-full py-3">
                Demander un devis gratuit
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </>
  );
}
