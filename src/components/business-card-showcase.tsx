"use client";

import { useEffect, useState } from "react";
import { site } from "@/lib/site";
import { ShareButtons } from "./share-buttons";
import { type BusinessCard, CARD_FILES, type CardFile, cardFileUrl } from "@/lib/cards-shared";
import { trackConversion } from "@/lib/track";
import { IconDownload, IconIdCard, IconShare } from "./icons";

type Props = { card: Pick<BusinessCard, "id" | "updated_at" | "full_name">; size?: "lg" | "sm"; className?: string };

/** Carte recto / verso qui se retourne au clic (ou au survol sur ordinateur). */
export function FlipCard({ card, size = "lg", className = "" }: Props) {
  const [back, setBack] = useState(false);
  return (
    <button
      type="button"
      onClick={() => setBack((b) => !b)}
      aria-label={back ? "Voir le recto de la carte" : "Voir le verso de la carte"}
      aria-pressed={back}
      className={`group block w-full [perspective:1800px] ${className}`}
    >
      <span
        className={`relative block aspect-[85/55] w-full transition-transform duration-700 ease-[var(--ease-out)] [transform-style:preserve-3d] motion-reduce:transition-none ${back ? "[transform:rotateY(180deg)]" : ""}`}
      >
        {(["recto", "verso"] as const).map((face) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={face}
            src={cardFileUrl(card, `${face}.png`)}
            alt={`Carte de visite de ${card.full_name} — ${face}`}
            width={1004}
            height={650}
            loading={size === "sm" ? "lazy" : "eager"}
            className={`absolute inset-0 size-full rounded-2xl object-cover shadow-[0_30px_60px_-25px_rgb(0_0_0/0.8)] ring-1 ring-white/10 [backface-visibility:hidden] ${face === "verso" ? "[transform:rotateY(180deg)]" : ""}`}
          />
        ))}
      </span>
      <span className="mt-3 block text-center text-xs text-muted">{back ? "Verso" : "Recto"} · touchez la carte pour la retourner</span>
    </button>
  );
}

const ORDER: CardFile[] = ["carte.pdf", "contact.vcf", "recto.png", "verso.png", "planche-a4.pdf"];
const HINTS: Record<CardFile, string> = {
  "carte.pdf": "Recto et verso, prêt à imprimer",
  "contact.vcf": "Ajout direct au répertoire",
  "recto.png": "Pour WhatsApp, e-mail, réseaux",
  "verso.png": "Avec le QR code",
  "planche-a4.pdf": "10 cartes + traits de coupe",
};

/** Boutons de téléchargement (le PDF et la fiche contact en avant). */
export function CardDownloads({ card, compact = false }: { card: Pick<BusinessCard, "id" | "updated_at">; compact?: boolean }) {
  const files = compact ? ORDER.slice(0, 2) : ORDER;
  return (
    <ul className={`grid gap-2 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-1"}`}>
      {files.map((f, i) => (
        <li key={f}>
          <a
            href={cardFileUrl(card, f, true)}
            download
            onClick={() => trackConversion("Carte de visite", { format: CARD_FILES[f].label })}
            className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${i === 0 ? "border-brand bg-brand/15 hover:bg-brand/25" : "border-navy hover:border-brand/60"}`}
          >
            {f === "contact.vcf" ? <IconIdCard className="size-5 shrink-0 text-brand-strong" /> : <IconDownload className="size-5 shrink-0 text-brand-strong" />}
            <span className="min-w-0">
              <span className="block text-sm font-medium text-white">{f === "contact.vcf" ? "Ajouter à mes contacts" : CARD_FILES[f].label}</span>
              <span className="block text-xs text-muted">{HINTS[f]}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * Partage de la carte : lien vers /carte (WhatsApp, LinkedIn…, avec l'image de la carte en aperçu)
 * et, sur téléphone, envoi direct de l'image recto (+ verso) par le menu de partage.
 */
export function CardShare({ card, label = "Partager ma carte" }: { card: Pick<BusinessCard, "id" | "updated_at" | "full_name" | "tagline">; label?: string }) {
  const [canSendFiles, setCanSendFiles] = useState(false);
  const [busy, setBusy] = useState(false);
  const url = `${site.url}/carte#carte-${card.id}`;
  const title = `Carte de visite — ${card.full_name}`;

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const probe = new File([new Blob(["x"], { type: "image/png" })], "test.png", { type: "image/png" });
        setCanSendFiles(typeof navigator.canShare === "function" && navigator.canShare({ files: [probe] }));
      } catch {
        setCanSendFiles(false);
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const sendImages = async () => {
    setBusy(true);
    try {
      const files = await Promise.all(
        (["recto", "verso"] as const).map(async (face) => {
          const blob = await (await fetch(cardFileUrl(card, `${face}.png`))).blob();
          return new File([blob], `carte-de-visite-${face}.png`, { type: "image/png" });
        }),
      );
      const shareUrl = /localhost/.test(url) ? `${location.origin}/carte#carte-${card.id}` : url;
      await navigator.share({ files, title, text: `${title}\n${shareUrl}` });
      trackConversion("Partage", { reseau: "image de la carte", cible: title });
    } catch {
      /* partage annulé */
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-3">
      {canSendFiles && (
        <button type="button" onClick={sendImages} disabled={busy} className="btn-secondary w-fit">
          <IconShare className="size-4" /> {busy ? "Préparation…" : "Envoyer l'image de ma carte"}
        </button>
      )}
      <ShareButtons url={url} title={title} text={card.tagline ?? undefined} label={label} />
    </div>
  );
}
