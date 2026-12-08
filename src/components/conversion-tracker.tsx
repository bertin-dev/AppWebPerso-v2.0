"use client";

import { useEffect } from "react";
import { trackConversion } from "@/lib/track";

/** Mesure les clics sur n'importe quel lien WhatsApp du site (bouton flottant, contact, devis…). */
export function ConversionTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[href*="wa.me/"]');
      if (link) trackConversion("Clic WhatsApp");
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}
