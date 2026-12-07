"use client";

import { usePathname } from "next/navigation";
import { ViewTransition } from "react";

/**
 * Fondu enchaîné entre les pages : la clé change à chaque route, React joue
 * l'animation de sortie de l'ancienne page et d'entrée de la nouvelle.
 * Les changements internes (formulaires, filtres, ?page=) n'animent pas la page.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <ViewTransition key={pathname} enter="page-enter" exit="page-exit" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
