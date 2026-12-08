"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { IconArrowRight, IconBriefcase, IconCode, IconFile, IconFolder, IconSearch, IconSparkles } from "./icons";

export type PaletteItem = {
  label: string;
  href: string;
  group: "Pages" | "Actions" | "Projets" | "Missions" | "Articles" | "Compétences";
  hint?: string;
  /** Texte cherché mais non affiché : description, technologies, mots-clés… */
  text?: string;
};

const GROUP_ICON = {
  Pages: IconArrowRight,
  Actions: IconSparkles,
  Projets: IconFolder,
  Missions: IconBriefcase,
  Articles: IconFile,
  Compétences: IconCode,
} as const;
const GROUP_ORDER = Object.keys(GROUP_ICON) as PaletteItem["group"][];
const norm = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Extrait autour du premier mot trouvé dans le texte caché (pour expliquer pourquoi le résultat sort). */
function snippet(text: string | undefined, words: string[]): string | null {
  if (!text) return null;
  const n = norm(text);
  for (const w of words) {
    const at = n.indexOf(w);
    if (at === -1) continue;
    // norm() garde une lettre par caractère accentué : les positions coïncident avec le texte en NFC
    const raw = text.normalize("NFC");
    let start = Math.max(0, at - 40);
    // on démarre l'extrait au début d'un mot
    if (start > 0) {
      const space = raw.indexOf(" ", start);
      start = space !== -1 && space < at ? space + 1 : start;
    }
    return `${start > 0 ? "…" : ""}${raw.slice(start, at + 80).trim()}${at + 80 < raw.length ? "…" : ""}`;
  }
  return null;
}

/** Palette de navigation au clavier : Ctrl+K / ⌘K (ou « / »). */
export function CommandPalette({ items }: { items: PaletteItem[] }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();

  // Index normalisé, calculé une fois
  const index = useMemo(() => items.map((i) => ({ item: i, title: norm(`${i.label} ${i.hint ?? ""}`), body: norm(i.text ?? "") })), [items]);

  const results = useMemo(() => {
    const words = norm(query.trim()).split(/\s+/).filter(Boolean);
    if (!words.length) return items.filter((i) => i.group === "Pages" || i.group === "Actions").map((item) => ({ item, excerpt: null }));
    return index
      .map(({ item, title, body }) => {
        // tous les mots doivent être trouvés (dans le titre ou le texte) ; le titre compte davantage
        let score = 0;
        for (const w of words) {
          if (title.includes(w)) score += title.startsWith(w) ? 4 : 3;
          else if (body.includes(w)) score += 1;
          else return null;
        }
        const inTitle = words.every((w) => title.includes(w));
        return { item, score, excerpt: inTitle ? null : snippet(item.text, words) };
      })
      .filter((r) => r !== null)
      .sort((a, b) => GROUP_ORDER.indexOf(a.item.group) - GROUP_ORDER.indexOf(b.item.group) || b.score - a.score)
      .slice(0, 50);
  }, [items, index, query]);

  const open = () => {
    setQuery("");
    setActive(0);
    dialog.current?.showModal();
    requestAnimationFrame(() => input.current?.focus());
  };
  const close = () => dialog.current?.close();
  const go = (item: PaletteItem | undefined) => {
    if (!item) return;
    close();
    if (item.href.startsWith("http") || item.href.startsWith("mailto:") || item.href.endsWith(".pdf")) window.open(item.href, "_blank", "noopener");
    else router.push(item.href);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        if (dialog.current?.open) close();
        else open();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="hidden items-center gap-2 rounded-lg border border-navy bg-black/20 px-2.5 py-1.5 text-xs text-muted transition hover:border-brand/60 hover:text-white md:inline-flex"
        aria-label="Rechercher (Ctrl+K)"
      >
        <IconSearch className="size-3.5" />
        <span>Rechercher</span>
        <kbd className="rounded border border-navy bg-surface-2 px-1.5 font-mono text-[10px]">Ctrl K</kbd>
      </button>
      <button type="button" onClick={open} className="btn-ghost size-9 p-0 md:hidden" aria-label="Rechercher">
        <IconSearch className="size-5" />
      </button>

      <dialog
        ref={dialog}
        aria-label="Recherche rapide"
        onClick={(e) => e.target === dialog.current && close()}
        className="m-auto mt-[12vh] w-[min(640px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-navy bg-[var(--glass-strong)] p-0 text-text shadow-[0_30px_80px_-20px_rgb(0_0_0/0.8)] backdrop-blur-xl backdrop:bg-black/60 backdrop:backdrop-blur-sm open:animate-[pop_0.35s_var(--ease-out)]"
      >
        <div className="flex items-center gap-3 border-b border-navy px-4">
          <IconSearch className="size-5 shrink-0 text-brand" />
          <input
            ref={input}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, results.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              } else if (e.key === "Enter") {
                e.preventDefault();
                go(results[active]?.item);
              }
            }}
            placeholder="Chercher un projet, un article, une technologie…"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={results[active] ? `${listId}-${active}` : undefined}
            className="h-14 flex-1 bg-transparent text-base outline-none placeholder:text-muted/60"
          />
          <kbd className="rounded border border-navy px-1.5 py-0.5 font-mono text-[10px] text-muted">Échap</kbd>
        </div>
        <ul id={listId} role="listbox" className="max-h-[55vh] overflow-y-auto p-2">
          {results.length === 0 && <li className="px-3 py-10 text-center text-sm text-muted">Aucun résultat pour « {query} »</li>}
          {results.map(({ item, excerpt }, i) => {
            const Icon = GROUP_ICON[item.group];
            const header = i === 0 || results[i - 1].item.group !== item.group;
            return (
              <li key={`${item.group}-${item.href}-${item.label}`} role="presentation">
                {header && <p className="px-3 pt-3 pb-1 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">{item.group}</p>}
                <div
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseMove={() => setActive(i)}
                  onClick={() => go(item)}
                  className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm aria-selected:bg-brand/15 aria-selected:text-white"
                >
                  <Icon className="size-4 shrink-0 text-brand" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{item.label}</span>
                    {excerpt && <span className="mt-0.5 block truncate text-xs text-muted/80">{excerpt}</span>}
                  </span>
                  {item.hint && <span className="max-w-[40%] shrink-0 truncate text-xs text-muted">{item.hint}</span>}
                </div>
              </li>
            );
          })}
        </ul>
        <p className="flex gap-4 border-t border-navy px-4 py-2 text-[11px] text-muted">
          <span>↑↓ naviguer</span>
          <span>↵ ouvrir</span>
          <span className="ml-auto">Astuce : « / » ouvre aussi la recherche</span>
        </p>
      </dialog>
    </>
  );
}
