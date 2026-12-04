"use client";

/**
 * Délègue le suivi du pointeur aux éléments `.spot` qu'il contient :
 * met à jour --mx / --my pour le halo défini dans globals.css.
 */
export function Spotlight({ children, className, as: Tag = "div" }: { children: React.ReactNode; className?: string; as?: "div" | "ul" | "section" }) {
  return (
    <Tag
      className={className}
      onPointerMove={(e) => {
        const el = (e.target as HTMLElement).closest<HTMLElement>(".spot");
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
    >
      {children}
    </Tag>
  );
}
