/** Données structurées schema.org (JSON-LD) pour les moteurs de recherche. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // Échappe « < » pour empêcher toute fermeture prématurée de la balise script
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\u003c") }}
    />
  );
}
