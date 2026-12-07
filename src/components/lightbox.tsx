"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { IconChevronLeft, IconChevronRight, IconX } from "./icons";

export type LightboxImage = { src: string; alt: string };

/**
 * Galerie de vignettes + visionneuse plein écran (<dialog>) :
 * flèches ← →, Échap, glissé tactile, compteur.
 */
export function Lightbox({
  images,
  className = "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4",
  thumbClassName = "aspect-[4/3]",
  sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw",
  objectPosition = "object-center",
}: {
  images: LightboxImage[];
  className?: string;
  thumbClassName?: string;
  sizes?: string;
  objectPosition?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const touchX = useRef<number | null>(null);
  const n = images.length;

  const show = (i: number) => {
    setIndex(i);
    dialog.current?.showModal();
  };
  const move = (delta: number) => setIndex((i) => (i + delta + n) % n);
  const current = images[index];

  return (
    <>
      <ul className={className}>
        {images.map((img, i) => (
          <li key={img.src}>
            <button
              type="button"
              onClick={() => show(i)}
              className={`group relative block w-full overflow-hidden rounded-xl border border-navy bg-surface-2 ${thumbClassName}`}
              aria-label={`Agrandir : ${img.alt}`}
            >
              <Image src={img.src} alt={img.alt} fill sizes={sizes} className={`object-cover ${objectPosition} transition duration-700 ease-[var(--ease-out)] group-hover:scale-[1.07]`} />
              <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 transition group-hover:opacity-100" />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label="Visionneuse d'images"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 50) move(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-text backdrop:bg-black/90 backdrop:backdrop-blur-md"
      >
        {current && (
          <div className="relative grid h-full grid-rows-[auto_1fr_auto]">
            <div className="flex items-center justify-between px-4 py-3">
              <p className="font-mono text-xs text-muted">
                {index + 1} / {n}
              </p>
              <button type="button" onClick={() => dialog.current?.close()} className="btn-ghost size-10 p-0" aria-label="Fermer" autoFocus>
                <IconX className="size-6" />
              </button>
            </div>
            <div className="relative mx-4 min-h-0 sm:mx-20">
              <Image key={current.src} src={current.src} alt={current.alt} fill sizes="100vw" className="animate-pop object-contain" />
            </div>
            <p className="px-4 py-4 text-center text-sm text-muted">{current.alt}</p>
            {n > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => move(-1)}
                  className="absolute top-1/2 left-2 grid size-12 -translate-y-1/2 place-items-center rounded-full border border-navy bg-[var(--glass-strong)] text-white transition hover:border-brand sm:left-5"
                  aria-label="Image précédente"
                >
                  <IconChevronLeft className="size-6" />
                </button>
                <button
                  type="button"
                  onClick={() => move(1)}
                  className="absolute top-1/2 right-2 grid size-12 -translate-y-1/2 place-items-center rounded-full border border-navy bg-[var(--glass-strong)] text-white transition hover:border-brand sm:right-5"
                  aria-label="Image suivante"
                >
                  <IconChevronRight className="size-6" />
                </button>
              </>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
