"use client";

import { useEffect, useRef, useState } from "react";
import { siFacebook, siWhatsapp, siX } from "simple-icons";
import { trackConversion } from "@/lib/track";
import { IconCheck, IconCopy, IconMail, IconShare } from "./icons";

/** LinkedIn n'est plus fourni par simple-icons : tracé du logo officiel. */
const LINKEDIN =
  "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z";

const Brand = ({ path, className = "size-4" }: { path: string; className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
    <path d={path} />
  </svg>
);

type Network = { id: string; label: string; href: string; icon: React.ReactNode };

function networks(url: string, title: string, text?: string): Network[] {
  const u = encodeURIComponent(url);
  const message = `${title}${text ? ` — ${text}` : ""}`;
  return [
    { id: "whatsapp", label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${message}\n${url}`)}`, icon: <Brand path={siWhatsapp.path} /> },
    { id: "linkedin", label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, icon: <Brand path={LINKEDIN} /> },
    { id: "facebook", label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, icon: <Brand path={siFacebook.path} /> },
    { id: "x", label: "X", href: `https://x.com/intent/post?url=${u}&text=${encodeURIComponent(title)}`, icon: <Brand path={siX.path} className="size-3.5" /> },
    {
      id: "email",
      label: "E-mail",
      href: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${message}\n\n${url}`)}`,
      icon: <IconMail className="size-4" />,
    },
  ];
}

/**
 * Boutons de partage : WhatsApp, LinkedIn, Facebook, X, e-mail, copie du lien
 * et partage natif du téléphone quand il existe.
 * - `bar` : rangée d'icônes (pages de détail) ;
 * - `menu` : un bouton « Partager » qui ouvre la liste (cartes).
 */
export function ShareButtons({
  url,
  title,
  text,
  variant = "bar",
  label = "Partager",
  className = "",
}: {
  url: string;
  title: string;
  text?: string;
  variant?: "bar" | "menu";
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const [native, setNative] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const [link, setLink] = useState(url);
  const list = networks(link, title, text);

  // Garde-fou : un lien « localhost » vu depuis le site en ligne est réécrit avec l'adresse réelle
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const u = new URL(url);
        if (/^(localhost|127\.0\.0\.1)$/.test(u.hostname) && u.origin !== location.origin) setLink(`${location.origin}${u.pathname}${u.search}${u.hash}`);
      } catch {
        /* adresse relative : laissée telle quelle */
      }
    });
    return () => cancelAnimationFrame(id);
  }, [url]);

  useEffect(() => {
    // Partage natif seulement sur écran tactile : sur ordinateur, la liste est plus pratique
    const id = requestAnimationFrame(() => setNative(typeof navigator.share === "function" && matchMedia("(pointer: coarse)").matches));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      trackConversion("Partage", { reseau: "lien copié", cible: title });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* presse-papiers indisponible */
    }
  };

  const shareNative = async () => {
    try {
      await navigator.share({ title, text, url: link });
      trackConversion("Partage", { reseau: "natif", cible: title });
    } catch {
      /* partage annulé */
    }
  };

  const links = (item: string) =>
    list.map((n) => (
      <a
        key={n.id}
        href={n.href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => {
          trackConversion("Partage", { reseau: n.label, cible: title });
          setOpen(false);
        }}
        title={`Partager sur ${n.label}`}
        aria-label={`Partager sur ${n.label}`}
        className={item}
      >
        {n.icon}
        {variant === "menu" && <span>{n.label}</span>}
      </a>
    ));

  const copyLabel = copied ? "Lien copié" : "Copier le lien";

  if (variant === "bar") {
    const btn = "grid size-9 place-items-center rounded-full border border-navy text-muted transition hover:border-brand hover:text-white";
    return (
      <div className={`flex flex-wrap items-center gap-2 ${className}`}>
        <span className="mr-1 text-sm text-muted">{label}</span>
        {native && (
          <button type="button" onClick={shareNative} className={btn} aria-label="Partager via…" title="Partager via…">
            <IconShare className="size-4" />
          </button>
        )}
        {links(btn)}
        <button type="button" onClick={copy} className={btn} aria-label={copyLabel} title={copyLabel}>
          {copied ? <IconCheck className="animate-pop size-4 text-success" /> : <IconCopy className="size-4" />}
        </button>
      </div>
    );
  }

  return (
    <div ref={box} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => (native ? shareNative() : setOpen((o) => !o))}
        aria-expanded={native ? undefined : open}
        aria-haspopup={native ? undefined : "menu"}
        className="inline-flex items-center gap-1.5 rounded-full border border-navy px-2.5 py-1 text-xs text-muted transition hover:border-brand hover:text-white"
      >
        <IconShare className="size-3.5" /> {label}
      </button>
      {open && (
        <div role="menu" className="animate-pop absolute right-0 bottom-full z-30 mb-2 grid w-48 gap-0.5 rounded-xl border border-navy bg-surface p-1.5 shadow-xl shadow-black/40">
          {links("flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-text/85 transition hover:bg-brand/10 hover:text-white")}
          <button
            type="button"
            onClick={copy}
            className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-text/85 transition hover:bg-brand/10 hover:text-white"
          >
            {copied ? <IconCheck className="size-4 text-success" /> : <IconCopy className="size-4" />} {copyLabel}
          </button>
        </div>
      )}
    </div>
  );
}
