import type { Metadata } from "next";
import { deletePricingPlan, savePricingPlan } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin";
import { PLATFORMS } from "@/lib/site";
import type { PricingPlan } from "@/lib/types";
import { ConfirmButton, SubmitButton } from "@/components/admin/confirm-button";
import { MissingTables } from "@/components/admin/cv-tabs";
import { AdminTitle, Field } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Formules & tarifs" };

type Row = PricingPlan & { published: boolean; sort_order: number };

export default async function AdminPricingPage() {
  const { db } = await requireAdmin();
  const { data, error } = await db.from("pricing_plans").select("*").order("sort_order");
  const rows = (data ?? []) as Row[];
  const drafts = rows.filter((r) => !r.published).length;

  return (
    <>
      <AdminTitle title="Formules & tarifs">
        Formules « à partir de » affichées sur la page Services. Seules les formules publiées sont visibles ; sans prix, la carte affiche
        « Sur devis ».
        {drafts > 0 && <strong className="text-accent"> {drafts} brouillon(s) à compléter.</strong>}
      </AdminTitle>
      {error ? (
        <MissingTables error={error.message} migration="20261207000000_pricing.sql" />
      ) : (
        <div className="grid gap-5">
          {rows.map((p) => (
            <div key={p.id} className={`card p-5 ${p.published ? "" : "border-accent/50"}`}>
              {!p.published && <p className="mb-3 text-xs font-medium text-accent">Brouillon — non visible sur le site</p>}
              <PlanForm p={p} />
              <form action={deletePricingPlan} className="mt-3">
                <input type="hidden" name="id" value={p.id} />
                <ConfirmButton message={`Supprimer la formule « ${p.name} » ?`}>Supprimer</ConfirmButton>
              </form>
            </div>
          ))}
          <div className="card p-5">
            <h2 className="mb-3 font-medium">Nouvelle formule</h2>
            <PlanForm />
          </div>
        </div>
      )}
    </>
  );
}

function PlanForm({ p }: { p?: Row }) {
  return (
    <form action={savePricingPlan} className="grid gap-3 md:grid-cols-4">
      {p && <input type="hidden" name="id" value={p.id} />}
      <Field label="Nom" className="md:col-span-2">
        <input name="name" defaultValue={p?.name} required className="input" />
      </Field>
      <Field label="Prix « à partir de »" hint="Vide = « Sur devis ».">
        <input name="price_from" type="number" min={0} step={1000} defaultValue={p?.price_from ?? ""} className="input" />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Devise">
          <select name="currency" defaultValue={p?.currency ?? "FCFA"} className="input">
            <option>FCFA</option>
            <option>EUR</option>
            <option>USD</option>
          </select>
        </Field>
        <Field label="Facturation">
          <select name="billing" defaultValue={p?.billing ?? "once"} className="input">
            <option value="once">Forfait</option>
            <option value="monthly">Par mois</option>
          </select>
        </Field>
      </div>
      <Field label="Plateforme" hint="Le bouton mène au devis de cette plateforme (sinon : contact).">
        <select name="platform" defaultValue={p?.platform ?? ""} className="input">
          <option value="">Aucune</option>
          {Object.entries(PLATFORMS).map(([k, v]) => (
            <option key={k} value={k}>
              {v.label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Délai indicatif" hint="Ex. 2 à 3 semaines.">
        <input name="delivery" defaultValue={p?.delivery ?? ""} className="input" />
      </Field>
      <Field label="Description" className="md:col-span-2">
        <input name="description" defaultValue={p?.description ?? ""} className="input" />
      </Field>
      <Field label="Inclus" hint="Un élément par ligne." className="md:col-span-4">
        <textarea name="features" rows={5} defaultValue={(p?.features ?? []).join("\n")} className="input" />
      </Field>
      <div className="flex flex-wrap items-end gap-4 md:col-span-4">
        <Field label="Ordre" className="w-24">
          <input name="sort_order" type="number" defaultValue={p?.sort_order ?? 0} className="input" />
        </Field>
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input type="checkbox" name="highlighted" defaultChecked={p?.highlighted ?? false} className="size-4" /> Mise en avant
        </label>
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input type="checkbox" name="published" defaultChecked={p?.published ?? false} className="size-4" /> Publiée
        </label>
        <SubmitButton className={p ? "btn-secondary" : "btn-primary"}>{p ? "Enregistrer" : "Ajouter la formule"}</SubmitButton>
      </div>
    </form>
  );
}
