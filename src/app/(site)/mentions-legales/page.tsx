import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = pageMetadata("/mentions-legales", {
  title: "Mentions légales & confidentialité",
  description: "Éditeur, hébergement, données personnelles collectées et vos droits sur le site de Bertin Mounok.",
  robots: { index: true, follow: true },
});

// À relire et adapter : ce texte décrit le fonctionnement technique du site, il ne remplace pas un conseil juridique.
const SECTIONS: { title: string; body: React.ReactNode }[] = [
  {
    title: "Éditeur du site",
    body: (
      <p>
        {site.name}, développeur indépendant — {site.location}.
        <br />
        Contact : <a href={`mailto:${site.email}`}>{site.email}</a> · <a href={site.phoneHref}>{site.phone}</a>
      </p>
    ),
  },
  {
    title: "Hébergement",
    body: (
      <p>
        Site hébergé par <strong>Vercel Inc.</strong> (440 N Barranca Ave #4133, Covina, CA 91723, États-Unis — vercel.com). Base de
        données et fichiers hébergés par <strong>Supabase</strong> (supabase.com).
      </p>
    ),
  },
  {
    title: "Données collectées",
    body: (
      <ul>
        <li>
          <strong>Formulaire de contact et demande de devis</strong> : nom, e-mail, téléphone et entreprise (facultatifs), message et
          détails du projet — pour vous répondre et établir un devis.
        </li>
        <li>
          <strong>Commentaires du blog</strong> : nom, e-mail facultatif (jamais affiché) et commentaire, publié seulement après modération.
        </li>
        <li>
          <strong>Newsletter</strong> : adresse e-mail, pour vous envoyer les nouveaux articles.
        </li>
        <li>
          <strong>Anti-spam</strong> : une empreinte irréversible (hachage) de votre adresse IP est conservée brièvement pour limiter
          les envois abusifs. L&apos;adresse IP elle-même n&apos;est pas enregistrée.
        </li>
      </ul>
    ),
  },
  {
    title: "Mesure d'audience et cookies",
    body: (
      <p>
        L&apos;audience et les performances sont mesurées avec Vercel Analytics et Vercel Speed Insights, de façon anonyme et agrégée, sans cookie publicitaire ni suivi d&apos;un site
        à l&apos;autre. Aucun cookie n&apos;est déposé pour les visiteurs ; seul l&apos;espace d&apos;administration utilise un cookie de
        session, indispensable à la connexion.
      </p>
    ),
  },
  {
    title: "Durée de conservation et partage",
    body: (
      <p>
        Les messages et demandes de devis sont conservés le temps nécessaire au traitement de votre demande et au suivi de la relation ;
        l&apos;inscription à la newsletter, jusqu&apos;à votre désinscription. Vos données ne sont ni vendues ni cédées ; elles sont
        uniquement traitées par les prestataires techniques cités ci-dessus.
      </p>
    ),
  },
  {
    title: "Vos droits",
    body: (
      <p>
        Vous pouvez demander l&apos;accès, la rectification ou la suppression de vos données, ou vous désinscrire de la newsletter, en
        écrivant à <a href={`mailto:${site.email}`}>{site.email}</a>. Une réponse vous sera apportée dans un délai d&apos;un mois.
      </p>
    ),
  },
  {
    title: "Propriété intellectuelle",
    body: (
      <p>
        Les textes, captures d&apos;écran et réalisations présentés sur ce site appartiennent à {site.name} ou à leurs clients
        respectifs ; toute reproduction nécessite une autorisation préalable. Les logos de technologies sont la propriété de leurs
        détenteurs.
      </p>
    ),
  },
];

export default function LegalPage() {
  return (
    <>
      <PageHeader eyebrow="Informations" title="Mentions légales & confidentialité">
        Qui édite ce site, où il est hébergé et ce qu&apos;il advient des informations que vous y laissez.
      </PageHeader>
      <div className="container-page grid gap-10 py-16 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Sommaire" className="hidden h-fit lg:sticky lg:top-24 lg:block">
          <ol className="grid gap-2 border-l border-navy pl-4 text-sm text-muted">
            {SECTIONS.map((s, i) => (
              <li key={s.title}>
                <a href={`#s${i + 1}`} className="transition hover:text-white">
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="prose-content grid max-w-3xl gap-6">
          {SECTIONS.map((s, i) => (
            <section key={s.title} id={`s${i + 1}`} className="scroll-mt-24">
              <h2 className="title-caps text-2xl">{s.title}</h2>
              <div className="rule-gradient mt-3 mb-4" />
              <div className="text-text/85 [&_a]:text-brand-strong [&_a:hover]:underline [&_li]:mt-2 [&_strong]:text-white [&_ul]:list-disc [&_ul]:pl-5">
                {s.body}
              </div>
            </section>
          ))}
          <p className="text-sm text-muted">
            Une question ? <Link href="/contact">Écrivez-moi</Link>.
          </p>
        </div>
      </div>
    </>
  );
}
