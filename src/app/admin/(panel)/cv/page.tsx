import type { Metadata } from "next";
import { deleteCertification, deleteEducation, saveCertification, saveEducation, saveProfile } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin";
import { ConfirmButton, SubmitButton } from "@/components/admin/confirm-button";
import { CvTabs, joinList, MissingTables } from "@/components/admin/cv-tabs";
import { AdminTitle, Field } from "@/components/admin/ui";

export const metadata: Metadata = { title: "CV — profil" };

type Row = Record<string, string | number | null>;

export default async function CvProfilePage() {
  const { db } = await requireAdmin();
  const [profile, education, certifications] = await Promise.all([
    db.from("profile").select("*").maybeSingle(),
    db.from("education").select("*").order("sort_order"),
    db.from("certifications").select("*").order("sort_order"),
  ]);
  const p = profile.data;
  const languages = ((p?.languages ?? []) as { name: string; level: string }[]).map((l) => `${l.name}: ${l.level}`).join("\n");

  return (
    <>
      <AdminTitle title="CV & profil">Contenu affiché sur l&apos;accueil, À propos, Compétences, Portfolio et le pied de page.</AdminTitle>
      <CvTabs current="/admin/cv" />
      {profile.error ? (
        <MissingTables error={profile.error.message} />
      ) : (
        <>
          <form action={saveProfile} className="card mb-10 grid gap-4 p-5 md:grid-cols-2">
            <h2 className="font-semibold md:col-span-2">Profil</h2>
            <Field label="Nom complet">
              <input name="full_name" defaultValue={p?.full_name ?? ""} required className="input" />
            </Field>
            <Field label="Titre" hint="Ex. Développeur Fullstack">
              <input name="headline" defaultValue={p?.headline ?? ""} required className="input" />
            </Field>
            <Field label="Années d'expérience (minimum)" hint="Calculées automatiquement depuis votre première expérience ; ce nombre sert de minimum.">
              <input name="years_experience" type="number" min={0} defaultValue={p?.years_experience ?? 0} className="input" />
            </Field>
            <Field label="Pays des clients" hint="Séparés par des virgules. Les pays des missions (champ « Lieu ») sont ajoutés automatiquement.">
              <input name="client_countries" defaultValue={joinList(p?.client_countries)} className="input" />
            </Field>
            <Field label="Résumé" className="md:col-span-2">
              <textarea name="summary" rows={4} defaultValue={p?.summary ?? ""} className="input" />
            </Field>
            <Field label="Langues" hint="Une par ligne : « Français: Courant ».">
              <textarea name="languages" rows={3} defaultValue={languages} className="input" />
            </Field>
            <div className="grid gap-4">
              <Field label="Distinction" hint="Laisser vide pour masquer le badge.">
                <input name="award_label" defaultValue={p?.award_label ?? ""} className="input" />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Année">
                  <input name="award_year" defaultValue={p?.award_year ?? ""} className="input" />
                </Field>
                <Field label="Projet">
                  <input name="award_project" defaultValue={p?.award_project ?? ""} className="input" />
                </Field>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 md:col-span-2">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="available" defaultChecked={p?.available ?? true} className="size-4" />
                Afficher « Disponible pour de nouveaux projets »
              </label>
              <SubmitButton>Enregistrer le profil</SubmitButton>
            </div>
          </form>

          <section className="mb-10">
            <h2 className="mb-4 text-lg font-semibold">Formation</h2>
            <div className="card grid gap-4 p-5">
              {((education.data ?? []) as Row[]).map((e) => (
                <EducationRow key={e.id} e={e} />
              ))}
              <EducationRow />
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-lg font-semibold">Certifications</h2>
            <div className="card grid gap-4 p-5">
              {((certifications.data ?? []) as Row[]).map((c) => (
                <CertificationRow key={c.id} c={c} />
              ))}
              <CertificationRow />
            </div>
          </section>
        </>
      )}
    </>
  );
}

function EducationRow({ e }: { e?: Row }) {
  return (
    <div className="flex flex-wrap items-end gap-3 border-b border-border pb-4 last:border-0 last:pb-0">
      <form action={saveEducation} className="flex flex-1 flex-wrap items-end gap-3">
        {e && <input type="hidden" name="id" value={e.id ?? ""} />}
        <Field label={e ? "Années" : "Nouveau diplôme — années"} className="w-36">
          <input name="years" defaultValue={e?.years ?? ""} required className="input" placeholder="2019 — 2020" />
        </Field>
        <Field label="Diplôme" className="min-w-48 flex-1">
          <input name="title" defaultValue={e?.title ?? ""} required className="input" />
        </Field>
        <Field label="École" className="min-w-40 flex-1">
          <input name="school" defaultValue={e?.school ?? ""} required className="input" />
        </Field>
        <Field label="Précision" className="min-w-40 flex-1">
          <input name="note" defaultValue={e?.note ?? ""} className="input" />
        </Field>
        <Field label="Ordre" className="w-20">
          <input name="sort_order" type="number" defaultValue={e?.sort_order ?? 0} className="input" />
        </Field>
        <SubmitButton className={e ? "btn-secondary" : undefined}>{e ? "Enregistrer" : "Ajouter"}</SubmitButton>
      </form>
      {e && (
        <form action={deleteEducation}>
          <input type="hidden" name="id" value={e.id ?? ""} />
          <ConfirmButton>Supprimer</ConfirmButton>
        </form>
      )}
    </div>
  );
}

function CertificationRow({ c }: { c?: Row }) {
  return (
    <div className="border-b border-border pb-4 last:border-0 last:pb-0">
      <form action={saveCertification} className="grid gap-3 md:grid-cols-[2fr_1.2fr_0.6fr_0.5fr]">
        {c && <input type="hidden" name="id" value={c.id ?? ""} />}
        <Field label={c ? "Intitulé" : "Nouvelle certification — intitulé"}>
          <input name="title" defaultValue={c?.title ?? ""} required className="input" />
        </Field>
        <Field label="Organisme">
          <input name="issuer" defaultValue={c?.issuer ?? ""} required className="input" />
        </Field>
        <Field label="Année">
          <input name="year" defaultValue={c?.year ?? ""} className="input" />
        </Field>
        <Field label="Ordre">
          <input name="sort_order" type="number" defaultValue={c?.sort_order ?? 0} className="input" />
        </Field>
        <Field label="Description" className="md:col-span-2">
          <input name="text" defaultValue={c?.text ?? ""} className="input" />
        </Field>
        <Field label="Lien (diplôme en ligne)">
          <input name="url" type="url" defaultValue={c?.url ?? ""} className="input" />
        </Field>
        <div className="flex items-end">
          <SubmitButton className={c ? "btn-secondary w-full" : "btn-primary w-full"}>{c ? "Enregistrer" : "Ajouter"}</SubmitButton>
        </div>
      </form>
      {c && (
        <form action={deleteCertification} className="mt-2">
          <input type="hidden" name="id" value={c.id ?? ""} />
          <ConfirmButton>Supprimer</ConfirmButton>
        </form>
      )}
    </div>
  );
}
