import type { Metadata } from "next";
import { deleteExperience, deleteMission, saveExperience, saveMission } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin";
import { ConfirmButton, SubmitButton } from "@/components/admin/confirm-button";
import { CvTabs, joinList, MissingTables } from "@/components/admin/cv-tabs";
import { AdminTitle, Field } from "@/components/admin/ui";

export const metadata: Metadata = { title: "CV — expériences" };

type Experience = {
  id: number;
  role: string;
  company: string;
  place: string | null;
  period: string;
  started_on: string | null;
  summary: string | null;
  stack: string[];
  url: string | null;
  sort_order: number;
  published: boolean;
};
type Mission = {
  id: number;
  experience_id: number | null;
  name: string;
  role: string | null;
  period: string | null;
  location: string | null;
  text: string;
  stack: string[];
  platforms: string[];
  achievements: string[];
  url: string | null;
  android_url?: string | null;
  ios_url?: string | null;
  outcome: string | null;
  badge: string | null;
  sort_order: number;
  published: boolean;
};

export default async function CvExperiencesPage() {
  const { db } = await requireAdmin();
  const [experiences, missions] = await Promise.all([
    db.from("experiences").select("*").order("sort_order").order("started_on", { ascending: false }),
    db.from("missions").select("*").order("sort_order"),
  ]);
  const error = experiences.error ?? missions.error;
  const allMissions = (missions.data ?? []) as Mission[];

  return (
    <>
      <AdminTitle title="Expériences & missions">
        Les expériences alimentent la page À propos ; les missions sans employeur forment la section « Missions freelance & remote » du
        portfolio.
      </AdminTitle>
      <CvTabs current="/admin/cv/experiences" />
      {error ? (
        <MissingTables error={error.message} />
      ) : (
        <>
          <section className="mb-12">
            <h2 className="mb-4 text-lg font-semibold">Missions freelance & remote</h2>
            <div className="grid gap-4">
              {allMissions
                .filter((m) => m.experience_id == null)
                .map((m) => (
                  <MissionForm key={m.id} m={m} />
                ))}
              <MissionForm />
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-lg font-semibold">Expériences professionnelles</h2>
            <div className="grid gap-6">
              {((experiences.data ?? []) as Experience[]).map((e) => (
                <div key={e.id} className="card p-5">
                  <ExperienceForm e={e} />
                  <details className="mt-5 border-t border-border pt-4">
                    <summary className="cursor-pointer text-sm font-medium">
                      Missions chez {e.company} ({allMissions.filter((m) => m.experience_id === e.id).length})
                    </summary>
                    <div className="mt-4 grid gap-4">
                      {allMissions
                        .filter((m) => m.experience_id === e.id)
                        .map((m) => (
                          <MissionForm key={m.id} m={m} experienceId={e.id} />
                        ))}
                      <MissionForm experienceId={e.id} />
                    </div>
                  </details>
                  <form action={deleteExperience} className="mt-4">
                    <input type="hidden" name="id" value={e.id} />
                    <ConfirmButton message="Supprimer cette expérience et ses missions ?">Supprimer l&apos;expérience</ConfirmButton>
                  </form>
                </div>
              ))}
              <div className="card p-5">
                <h3 className="mb-3 font-medium">Nouvelle expérience</h3>
                <ExperienceForm />
              </div>
            </div>
          </section>
        </>
      )}
    </>
  );
}

function ExperienceForm({ e }: { e?: Experience }) {
  return (
    <form action={saveExperience} className="grid gap-3 md:grid-cols-3">
      {e && <input type="hidden" name="id" value={e.id} />}
      <Field label="Poste">
        <input name="role" defaultValue={e?.role} required className="input" />
      </Field>
      <Field label="Entreprise">
        <input name="company" defaultValue={e?.company} required className="input" />
      </Field>
      <Field label="Lieu">
        <input name="place" defaultValue={e?.place ?? ""} className="input" />
      </Field>
      <Field label="Période affichée" hint="Ex. Févr. 2022 — aujourd'hui">
        <input name="period" defaultValue={e?.period} required className="input" />
      </Field>
      <Field label="Début (pour le tri)">
        <input name="started_on" type="month" defaultValue={e?.started_on?.slice(0, 7) ?? ""} className="input" />
      </Field>
      <Field label="Ordre" hint="Plus petit = en premier.">
        <input name="sort_order" type="number" defaultValue={e?.sort_order ?? 0} className="input" />
      </Field>
      <Field label="Résumé" className="md:col-span-3">
        <textarea name="summary" rows={2} defaultValue={e?.summary ?? ""} className="input" />
      </Field>
      <Field label="Technologies" hint="Séparées par des virgules." className="md:col-span-2">
        <input name="stack" defaultValue={joinList(e?.stack)} className="input" />
      </Field>
      <Field label="Site web">
        <input name="url" type="url" defaultValue={e?.url ?? ""} className="input" />
      </Field>
      <div className="flex flex-wrap items-center gap-4 md:col-span-3">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="published" defaultChecked={e?.published ?? true} className="size-4" /> Affichée sur le site
        </label>
        <SubmitButton className={e ? "btn-secondary" : "btn-primary"}>{e ? "Enregistrer" : "Ajouter l'expérience"}</SubmitButton>
      </div>
    </form>
  );
}

function MissionForm({ m, experienceId }: { m?: Mission; experienceId?: number }) {
  const freelance = experienceId == null;
  return (
    <div className={freelance ? "card p-5" : "rounded-lg border border-border p-4"}>
      {!m && <h3 className="mb-3 text-sm font-medium">{freelance ? "Nouvelle mission freelance" : "Nouvelle mission"}</h3>}
      <form action={saveMission} className="grid gap-3 md:grid-cols-3">
        {m && <input type="hidden" name="id" value={m.id} />}
        {experienceId != null && <input type="hidden" name="experience_id" value={experienceId} />}
        <Field label="Nom du projet">
          <input name="name" defaultValue={m?.name} required className="input" />
        </Field>
        {freelance && (
          <>
            <Field label="Période">
              <input name="period" defaultValue={m?.period ?? ""} className="input" placeholder="Janv. — avr. 2025" />
            </Field>
            <Field label="Lieu / pays du client">
              <input name="location" defaultValue={m?.location ?? ""} className="input" />
            </Field>
          </>
        )}
        <Field label="Rôle" className={freelance ? "md:col-span-3" : "md:col-span-2"}>
          <input name="role" defaultValue={m?.role ?? ""} className="input" placeholder="Conception, développement mobile…" />
        </Field>
        <Field label="Description" className="md:col-span-3">
          <textarea name="text" rows={2} defaultValue={m?.text ?? ""} className="input" />
        </Field>
        <Field label="Réalisations" hint="Une par ligne." className="md:col-span-3">
          <textarea name="achievements" rows={4} defaultValue={(m?.achievements ?? []).join("\n")} className="input" />
        </Field>
        <Field label="Lien Web" hint="Laisser vide si aucun.">
          <input name="url" type="url" defaultValue={m?.url ?? ""} className="input" placeholder="https://…" />
        </Field>
        <Field label="Lien Android" hint="Play Store ou APK.">
          <input name="android_url" type="url" defaultValue={m?.android_url ?? ""} className="input" placeholder="https://play.google.com/…" />
        </Field>
        <Field label="Lien iOS" hint="App Store ou TestFlight.">
          <input name="ios_url" type="url" defaultValue={m?.ios_url ?? ""} className="input" placeholder="https://apps.apple.com/…" />
        </Field>
        <Field label="Résultat / livraison" className="md:col-span-3">
          <input name="outcome" defaultValue={m?.outcome ?? ""} className="input" placeholder="Déployé chez…" />
        </Field>
        <Field label="Technologies" hint="Séparées par des virgules.">
          <input name="stack" defaultValue={joinList(m?.stack)} className="input" />
        </Field>
        <Field label="Plateformes" hint="Web, Android, iOS…">
          <input name="platforms" defaultValue={joinList(m?.platforms)} className="input" />
        </Field>
        {freelance ? (
          <Field label="Badge" hint="Ex. un prix obtenu (facultatif).">
            <input name="badge" defaultValue={m?.badge ?? ""} className="input" />
          </Field>
        ) : (
          <span />
        )}
        <div className="flex flex-wrap items-end gap-4 md:col-span-3">
          <Field label="Ordre" className="w-24">
            <input name="sort_order" type="number" defaultValue={m?.sort_order ?? 0} className="input" />
          </Field>
          <label className="flex items-center gap-2 pb-2 text-sm">
            <input type="checkbox" name="published" defaultChecked={m?.published ?? true} className="size-4" /> Affichée
          </label>
          <SubmitButton className={m ? "btn-secondary" : "btn-primary"}>{m ? "Enregistrer" : "Ajouter la mission"}</SubmitButton>
        </div>
      </form>
      {m && (
        <form action={deleteMission} className="mt-2">
          <input type="hidden" name="id" value={m.id} />
          <ConfirmButton message="Supprimer cette mission ?">Supprimer</ConfirmButton>
        </form>
      )}
    </div>
  );
}
