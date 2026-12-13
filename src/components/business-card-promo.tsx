import Link from "next/link";
import { getFeaturedCard } from "@/lib/cards";
import { CardDownloads, CardShare, FlipCard } from "./business-card-showcase";
import { IconArrowRight } from "./icons";

/** Encart « Ma carte de visite » (accueil, À propos) : seulement si une carte est publiée. */
export async function BusinessCardPromo({ className = "" }: { className?: string }) {
  const card = await getFeaturedCard();
  if (!card) return null;
  return (
    <section className={`container-page ${className}`} aria-label="Carte de visite">
      <div className="card reveal grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div>
          <p className="eyebrow">Carte de visite</p>
          <h2 className="title-caps mt-3 text-3xl">Gardez mes coordonnées</h2>
          <p className="mt-3 text-muted">Ajoutez-moi à vos contacts en un clic ou téléchargez ma carte pour l&apos;imprimer ou la transférer.</p>
          <div className="mt-6">
            <CardDownloads card={card} compact />
          </div>
          <div className="mt-5">
            <CardShare card={card} />
          </div>
          <Link href="/carte" className="mt-4 inline-flex items-center gap-1 text-sm text-brand transition hover:text-brand-strong">
            Tous les formats (PNG, planche A4…) <IconArrowRight className="size-4" />
          </Link>
        </div>
        <FlipCard card={card} size="sm" className="mx-auto max-w-xl" />
      </div>
    </section>
  );
}
