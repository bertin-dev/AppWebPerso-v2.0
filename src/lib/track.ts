"use client";

import { track } from "@vercel/analytics";
import { useEffect, useRef } from "react";

/**
 * Événements de conversion envoyés à Vercel Analytics (onglet « Events »),
 * avec la page d'où vient le visiteur : on voit quelles pages mènent à un devis.
 */
export type Conversion = "Devis envoyé" | "Message envoyé" | "Inscription newsletter" | "Témoignage envoyé" | "Clic WhatsApp" | "Partage" | "Carte de visite";

export function trackConversion(event: Conversion, props: Record<string, string> = {}) {
  try {
    track(event, { page: window.location.pathname, ...props });
  } catch {
    // la mesure d'audience ne doit jamais casser un formulaire
  }
}

/** Envoie l'événement une seule fois, quand le formulaire passe en succès. */
export function useTrackSuccess(ok: boolean, event: Conversion, props?: Record<string, string>) {
  const sent = useRef(false);
  useEffect(() => {
    if (!ok || sent.current) return;
    sent.current = true;
    trackConversion(event, props);
  }, [ok, event, props]);
}
