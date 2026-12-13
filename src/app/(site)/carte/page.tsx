import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedCards } from "@/lib/cards";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { CardDownloads, CardShare, FlipCard } from "@/components/business-card-showcase";
import { EmptyState, PageHeader } from "@/components/ui";

export const metadata: Metadata = pageMetadata("/carte", {
  title: "Carte de visite",
  description: `Téléchargez la carte de visite de ${site.name} (PDF, image) ou ajoutez ses coordonnées directement à vos contacts.`,
});

export default async function CardPage() {
  const cards = await getPublishedCards();
  return (
    <>
      <PageHeader
        eyebrow="Carte de visite"
        title={
          <>
            Gardez mes <span className="text-gradient">coordonnées</span>
          </>
        }
      >
        Enregistrez-moi dans vos contacts en un clic, ou téléchargez ma carte en PDF pour l&apos;imprimer ou la transférer.
      </PageHeader>

      <div className="container-page grid gap-16 py-14">
        {cards.length === 0 ? (
          <EmptyState>
            La carte de visite arrive bientôt. En attendant, <Link href="/contact" className="text-brand underline">écrivez-moi</Link>.
          </EmptyState>
        ) : (
          cards.map((card) => (
            <section key={card.id} id={`carte-${card.id}`} className="grid scroll-mt-24 items-center gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]" aria-label={card.label}>
              <FlipCard card={card} />
              <div className="grid gap-6">
                <div>
                  <h2 className="title-caps text-2xl">{card.full_name}</h2>
                  {card.job_title && <p className="mt-1 text-muted">{card.job_title}</p>}
                </div>
                <CardDownloads card={card} />
                <CardShare card={card} />
              </div>
            </section>
          ))
        )}
      </div>
    </>
  );
}
