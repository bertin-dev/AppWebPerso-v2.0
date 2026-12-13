import type { Metadata } from "next";
import Link from "next/link";
import { deleteBusinessCard, duplicateBusinessCard } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin";
import { type BusinessCard, CARD_COLUMNS, CARD_FILES, CARD_TEMPLATES, type CardFile, cardFileUrl } from "@/lib/cards";
import { site } from "@/lib/site";
import { CardDesigner, type DesignerValues } from "@/components/admin/card-designer";
import { ConfirmButton, SubmitButton } from "@/components/admin/confirm-button";
import { MissingTables } from "@/components/admin/cv-tabs";
import { AdminTitle } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Cartes de visite" };

/** Valeurs d'une nouvelle carte : reprises des coordonnées du site. */
const BLANK: DesignerValues = {
  label: "Nouvelle carte",
  template: "prestige",
  full_name: "Bertin MOUNOK",
  job_title: "Développeur Full Stack",
  job_subtitle: "Web & Mobile",
  motto: "Innover • Développer • Accompagner",
  experience_badge: "10 ans d'expérience",
  tagline: "Votre partenaire pour une transformation digitale réussie",
  expertise_title: "Mes expertises",
  expertises: ["Développement Web & Mobile", "ASP.NET Core / C#", "Flutter / Dart", "PHP / Laravel", "React Native / Node.js", "Intégration de systèmes", "DevOps"],
  tech_stack: ["Flutter", ".NET", "PHP", "React", "Node.js", "Laravel", "DevOps"],
  logo_url: null,
  phone_whatsapp: true,
  phone: site.phone,
  email: site.email,
  website: site.url.replace(/^https?:\/\//, ""),
  location: site.location,
  linkedin: "bertin-mounok",
  github: "bertin-dev",
  accent: "#d4a437",
  show_photo: false,
  photo_url: null,
  show_qr: true,
  qr_target: "carte",
  published: false,
  featured: false,
  sort_order: 0,
};

export default async function AdminCardsPage({ searchParams }: PageProps<"/admin/cartes">) {
  const { db } = await requireAdmin();
  const { carte, ok } = await searchParams;
  const { data, error } = await db.from("business_cards").select(CARD_COLUMNS).order("featured", { ascending: false }).order("sort_order").order("id");
  if (error) {
    return (
      <>
        <AdminTitle title="Cartes de visite" />
        <MissingTables error={error.message} migration="20261212000000_business_cards.sql" />
      </>
    );
  }
  const cards = (data ?? []) as BusinessCard[];
  const selected = carte === "new" ? null : (cards.find((c) => String(c.id) === carte) ?? cards[0] ?? null);
  const creating = carte === "new" || !selected;
  const { downloads: _d, updated_at: _u, ...values } = selected ?? { ...BLANK, downloads: 0, updated_at: "" };
  void [_d, _u];

  return (
    <>
      <AdminTitle title="Cartes de visite" action={{ href: "/admin/cartes?carte=new", label: "Nouvelle carte" }}>
        Choisissez un modèle, ajustez le texte et la couleur : l&apos;aperçu se met à jour en direct. Une carte publiée est téléchargeable sur{" "}
        <Link href="/carte" target="_blank" className="text-brand underline">
          /carte
        </Link>
        ; celle mise en avant apparaît aussi sur l&apos;accueil et la page À propos.
      </AdminTitle>

      {ok && <p className="mb-6 rounded-lg border border-success/40 bg-success/10 px-4 py-2 text-sm">Carte enregistrée.</p>}

      {cards.length > 0 && (
        <ul className="mb-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((c) => (
            <li key={c.id}>
              <Link
                href={`/admin/cartes?carte=${c.id}`}
                className={`block rounded-xl border p-2 transition ${!creating && selected?.id === c.id ? "border-brand ring-2 ring-brand/30" : "border-border hover:border-brand/50"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cardFileUrl(c, "recto.png")} alt="" className="aspect-[85/55] w-full rounded-lg bg-black/10 object-cover" loading="lazy" />
                <span className="mt-2 flex items-center justify-between gap-2 text-sm">
                  <span className="truncate font-medium">{c.label}</span>
                  <span className="shrink-0 text-xs text-muted">{CARD_TEMPLATES[c.template]?.label}</span>
                </span>
                <span className="mt-1 flex flex-wrap gap-1.5 text-[11px]">
                  <span className={`rounded-full px-2 py-0.5 ${c.published ? "bg-success/15 text-success" : "bg-accent/15 text-accent"}`}>{c.published ? "Publiée" : "Brouillon"}</span>
                  {c.featured && <span className="rounded-full bg-brand/15 px-2 py-0.5 text-brand">Mise en avant</span>}
                  <span className="rounded-full bg-black/10 px-2 py-0.5 text-muted">{c.downloads} téléchargement(s)</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="card p-5 sm:p-6">
        <h2 className="mb-5 font-semibold">{creating ? "Nouvelle carte" : `Modifier « ${selected.label} »`}</h2>
        <CardDesigner key={creating ? "new" : selected.id} initial={values as DesignerValues} />
      </div>

      {!creating && (
        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_auto]">
          <div className="card p-5">
            <h2 className="font-semibold">Fichiers générés</h2>
            <p className="mt-1 text-xs text-muted">Version enregistrée (pas les modifications en cours).</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {(Object.keys(CARD_FILES) as CardFile[]).map((f) => (
                <li key={f}>
                  <a href={cardFileUrl(selected, f)} target="_blank" rel="noopener noreferrer" className="btn-secondary text-sm">
                    {CARD_FILES[f].label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="card flex flex-wrap items-center gap-3 p-5">
            <form action={duplicateBusinessCard}>
              <input type="hidden" name="id" value={selected.id} />
              <SubmitButton className="btn-secondary">Dupliquer</SubmitButton>
            </form>
            <form action={deleteBusinessCard}>
              <input type="hidden" name="id" value={selected.id} />
              <ConfirmButton message={`Supprimer la carte « ${selected.label} » ?`}>Supprimer</ConfirmButton>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
