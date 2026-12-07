import type { Metadata } from "next";
import { deleteTestimonial, saveTestimonial } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin";
import { ConfirmButton, SubmitButton } from "@/components/admin/confirm-button";
import { MissingTables } from "@/components/admin/cv-tabs";
import { AdminTitle, Badge, dt, Field } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Témoignages" };

type Row = {
  id: number;
  author: string;
  role: string | null;
  company: string | null;
  project: string | null;
  content: string;
  rating: number;
  email: string | null;
  published: boolean;
  sort_order: number;
  created_at: string;
};

export default async function AdminTestimonialsPage() {
  const { db } = await requireAdmin();
  const { data, error } = await db.from("testimonials").select("*").order("published").order("created_at", { ascending: false });
  const rows = (data ?? []) as Row[];
  const pending = rows.filter((r) => !r.published).length;

  return (
    <>
      <AdminTitle title={`Témoignages (${rows.length})`}>
        Avis affichés sur l&apos;accueil et la page /temoignage. Ceux proposés par les visiteurs arrivent ici non publiés
        {pending > 0 && <strong className="text-accent"> — {pending} à valider</strong>}.
      </AdminTitle>
      {error ? (
        <MissingTables error={error.message} migration="20261205000000_features.sql" />
      ) : (
        <div className="grid gap-4">
          {rows.map((t) => (
            <div key={t.id} className={`card p-5 ${t.published ? "" : "border-accent"}`}>
              <p className="mb-3 flex flex-wrap items-center gap-2 text-xs text-muted">
                <Badge status={t.published ? "published" : "pending"} /> Reçu le {dt(t.created_at)}
                {t.email && (
                  <a href={`mailto:${t.email}`} className="text-brand hover:underline">
                    {t.email}
                  </a>
                )}
              </p>
              <TestimonialForm t={t} />
              <form action={deleteTestimonial} className="mt-2">
                <input type="hidden" name="id" value={t.id} />
                <ConfirmButton message={`Supprimer l'avis de ${t.author} ?`}>Supprimer</ConfirmButton>
              </form>
            </div>
          ))}
          <div className="card p-5">
            <h2 className="mb-3 font-semibold">Ajouter un témoignage</h2>
            <TestimonialForm />
          </div>
        </div>
      )}
    </>
  );
}

function TestimonialForm({ t }: { t?: Row }) {
  return (
    <form action={saveTestimonial} className="grid gap-3 md:grid-cols-4">
      {t && <input type="hidden" name="id" value={t.id} />}
      <Field label="Auteur">
        <input name="author" defaultValue={t?.author} required className="input" />
      </Field>
      <Field label="Fonction">
        <input name="role" defaultValue={t?.role ?? ""} className="input" />
      </Field>
      <Field label="Entreprise">
        <input name="company" defaultValue={t?.company ?? ""} className="input" />
      </Field>
      <Field label="Projet">
        <input name="project" defaultValue={t?.project ?? ""} className="input" />
      </Field>
      <Field label="Avis" className="md:col-span-4">
        <textarea name="content" rows={3} defaultValue={t?.content} required className="input" />
      </Field>
      <Field label="Note">
        <select name="rating" defaultValue={t?.rating ?? 5} className="input">
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {"★".repeat(n)} ({n}/5)
            </option>
          ))}
        </select>
      </Field>
      <Field label="E-mail (privé)">
        <input name="email" type="email" defaultValue={t?.email ?? ""} className="input" />
      </Field>
      <Field label="Ordre">
        <input name="sort_order" type="number" defaultValue={t?.sort_order ?? 0} className="input" />
      </Field>
      <div className="flex items-end gap-4">
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input type="checkbox" name="published" defaultChecked={t?.published ?? true} className="size-4" /> Publié
        </label>
        <SubmitButton className={t ? "btn-secondary" : "btn-primary"}>{t ? "Enregistrer" : "Ajouter"}</SubmitButton>
      </div>
    </form>
  );
}
