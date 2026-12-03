import Image from "next/image";
import {
  addMedia,
  deleteAgenda,
  deleteMedia,
  deleteOngoing,
  saveAgenda,
  saveMedia,
  saveOngoing,
} from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin";
import { mediaUrl } from "@/lib/supabase/env";
import type { AgendaItem, Media, OngoingProject } from "@/lib/types";
import { ConfirmButton, SubmitButton } from "@/components/admin/confirm-button";
import { ImageUploader } from "@/components/admin/image-uploader";
import { AdminTitle, Field } from "@/components/admin/ui";

const PAGES = [
  ["home", "Page d'accueil"],
  ["about", "Page À propos"],
] as const;
const PLACEMENTS = [
  ["hero", "Bandeau principal"],
  ["top", "Haut"],
  ["middle", "Milieu"],
  ["bottom", "Bas"],
  ["footer", "Pied de page"],
] as const;

/** ISO → valeur d'un champ datetime-local, à l'heure de Douala (UTC+1). */
function localInput(iso: string) {
  return new Date(new Date(iso).getTime() + 3600_000).toISOString().slice(0, 16);
}

export default async function AdminHomePage() {
  const { db } = await requireAdmin();
  const [{ data: media }, { data: agenda }, { data: ongoing }] = await Promise.all([
    db.from("media").select("*").order("sort_order"),
    db.from("agenda_items").select("*").order("starts_at", { ascending: false }),
    db.from("ongoing_projects").select("*").order("created_at", { ascending: false }),
  ]);

  return (
    <>
      <AdminTitle title="Accueil & À propos">Images, agenda et projets en cours affichés sur le site.</AdminTitle>

      {PAGES.map(([page, pageLabel]) => (
        <section key={page} className="mb-10">
          <h2 className="mb-4 text-lg font-semibold">Images — {pageLabel}</h2>
          <div className="grid gap-6">
            {PLACEMENTS.map(([placement, label]) => {
              const items = ((media ?? []) as Media[]).filter((m) => m.page === page && m.placement === placement);
              return (
                <div key={placement} className="card p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-medium">
                      {label} <span className="text-sm text-muted">({items.length})</span>
                    </h3>
                    <ImageUploader folder={page} multiple onUploaded={addMedia.bind(null, page, placement)} />
                  </div>
                  {items.length > 0 && (
                    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {items.map((m) => (
                        <li key={m.id} className="rounded-lg border border-border p-3">
                          <div className="relative mb-3 aspect-[4/3] overflow-hidden rounded bg-surface-2">
                            <Image src={mediaUrl(m.path)!} alt="" fill sizes="300px" className="object-cover" />
                          </div>
                          <form action={saveMedia} className="grid gap-2">
                            <input type="hidden" name="id" value={m.id} />
                            <input name="title" defaultValue={m.title ?? ""} placeholder="Titre" className="input" />
                            <textarea name="description" defaultValue={m.description ?? ""} placeholder="Légende" rows={2} className="input" />
                            <div className="flex gap-2">
                              <select name="placement" defaultValue={m.placement} className="input" aria-label="Emplacement">
                                {PLACEMENTS.map(([k, l]) => (
                                  <option key={k} value={k}>{l}</option>
                                ))}
                              </select>
                              <input name="sort_order" type="number" defaultValue={m.sort_order} className="input w-28" aria-label="Ordre" />
                            </div>
                            <SubmitButton className="btn-secondary">Enregistrer</SubmitButton>
                          </form>
                          <form action={deleteMedia} className="mt-2">
                            <input type="hidden" name="id" value={m.id} />
                            <ConfirmButton className="btn-danger w-full" message="Supprimer cette image ?">Supprimer</ConfirmButton>
                          </form>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}

      <section className="mb-10">
        <h2 className="mb-4 text-lg font-semibold">Agenda</h2>
        <div className="card grid gap-4 p-5">
          {((agenda ?? []) as AgendaItem[]).map((a) => (
            <div key={a.id} className="flex flex-wrap items-end gap-3 border-b border-border pb-4">
              <form action={saveAgenda} className="flex flex-1 flex-wrap items-end gap-3">
                <input type="hidden" name="id" value={a.id} />
                <Field label="Libellé" className="min-w-56 flex-1"><input name="label" defaultValue={a.label} required className="input" /></Field>
                <Field label="Début"><input name="starts_at" type="datetime-local" defaultValue={localInput(a.starts_at)} required className="input" /></Field>
                <Field label="Fin"><input name="ends_at" type="datetime-local" defaultValue={localInput(a.ends_at)} required className="input" /></Field>
                <SubmitButton className="btn-secondary">Enregistrer</SubmitButton>
              </form>
              <form action={deleteAgenda}>
                <input type="hidden" name="id" value={a.id} />
                <ConfirmButton>Supprimer</ConfirmButton>
              </form>
            </div>
          ))}
          <form action={saveAgenda} className="flex flex-wrap items-end gap-3">
            <Field label="Nouvel événement" className="min-w-56 flex-1"><input name="label" required className="input" /></Field>
            <Field label="Début"><input name="starts_at" type="datetime-local" required className="input" /></Field>
            <Field label="Fin"><input name="ends_at" type="datetime-local" required className="input" /></Field>
            <SubmitButton>Ajouter</SubmitButton>
          </form>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold">Projets en cours</h2>
        <div className="grid gap-4">
          {((ongoing ?? []) as OngoingProject[]).map((p) => (
            <div key={p.id} className="card p-5">
              <form action={saveOngoing} className="grid gap-3">
                <input type="hidden" name="id" value={p.id} />
                <Field label="Titre"><input name="title" defaultValue={p.title} required className="input" /></Field>
                <Field label="Description"><textarea name="description" defaultValue={p.description} rows={3} className="input" /></Field>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="published" defaultChecked={p.published} /> Affiché sur le site
                </label>
                <SubmitButton className="btn-secondary w-fit">Enregistrer</SubmitButton>
              </form>
              <form action={deleteOngoing} className="mt-2">
                <input type="hidden" name="id" value={p.id} />
                <ConfirmButton>Supprimer</ConfirmButton>
              </form>
            </div>
          ))}
          <form action={saveOngoing} className="card grid gap-3 p-5">
            <h3 className="font-medium">Nouveau projet en cours</h3>
            <Field label="Titre"><input name="title" required className="input" /></Field>
            <Field label="Description"><textarea name="description" rows={3} className="input" /></Field>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="published" defaultChecked /> Affiché sur le site
            </label>
            <SubmitButton className="w-fit">Ajouter</SubmitButton>
          </form>
        </div>
      </section>
    </>
  );
}
