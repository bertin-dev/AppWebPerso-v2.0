"use client";

import { useState } from "react";
import { IconCheck, IconCopy } from "./icons";

/** Copie une valeur dans le presse-papiers avec retour visuel. */
export function CopyButton({ value, label = "Copier" }: { value: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setDone(true);
          setTimeout(() => setDone(false), 1800);
        } catch {
          /* presse-papiers indisponible : rien à faire */
        }
      }}
      className="grid size-8 shrink-0 place-items-center rounded-md border border-navy text-muted transition hover:border-brand hover:text-white"
      aria-label={done ? "Copié" : label}
      title={done ? "Copié !" : label}
    >
      {done ? <IconCheck className="animate-pop size-4 text-success" /> : <IconCopy className="size-4" />}
    </button>
  );
}
