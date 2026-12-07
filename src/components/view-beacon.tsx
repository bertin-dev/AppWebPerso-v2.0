"use client";

import { useEffect } from "react";

/** Enregistre une lecture d'article, une seule fois par session de navigation. */
export function ViewBeacon({ slug }: { slug: string }) {
  useEffect(() => {
    const key = `viewed:${slug}`;
    try {
      if (sessionStorage.getItem(key)) return;
    } catch {}
    const t = setTimeout(() => {
      try {
        sessionStorage.setItem(key, "1");
      } catch {}
      fetch("/api/views", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug }), keepalive: true }).catch(() => {});
    }, 3000); // ignore les rebonds immédiats
    return () => clearTimeout(t);
  }, [slug]);
  return null;
}
