import type { Metadata } from "next";
import { deleteSkill, deleteSkillGroup, saveSkill, saveSkillGroup, setSkillIcon } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin";
import { ConfirmButton, SubmitButton } from "@/components/admin/confirm-button";
import { CvTabs, MissingTables } from "@/components/admin/cv-tabs";
import { ImageUploader } from "@/components/admin/image-uploader";
import { AdminTitle, Field } from "@/components/admin/ui";
import { TechLogo } from "@/components/tech-logo";

export const metadata: Metadata = { title: "CV — compétences" };

type Group = { id: number; title: string; kind: "stack" | "tools" | "badges"; sort_order: number };
type SkillRow = {
  id: number;
  group_id: number;
  name: string;
  note: string | null;
  si: string | null;
  icon_svg: string | null;
  icon_hex: string | null;
  icon_path: string | null;
  sort_order: number;
};

const KINDS = [
  ["stack", "Bloc de technologies (page Compétences)"],
  ["tools", "Outils (liste avec logos)"],
  ["badges", "Badges texte (méthodes, collaboration…)"],
] as const;

export default async function CvSkillsPage() {
  const { db } = await requireAdmin();
  const [groups, skills] = await Promise.all([
    db.from("skill_groups").select("*").order("sort_order"),
    db.from("skills").select("*").order("sort_order"),
  ]);
  const error = groups.error ?? skills.error;

  return (
    <>
      <AdminTitle title="Compétences">
        Pour un logo, indiquez l&apos;identifiant{" "}
        <a href="https://simpleicons.org" target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">
          simpleicons.org
        </a>{" "}
        (ex. <code>react</code>, <code>dotnet</code>, <code>flutter</code>) : il est récupéré à l&apos;enregistrement. Sinon, téléversez une
        image.
      </AdminTitle>
      <CvTabs current="/admin/cv/competences" />
      {error ? (
        <MissingTables error={error.message} />
      ) : (
        <div className="grid gap-8">
          {((groups.data ?? []) as Group[]).map((g) => {
            const items = ((skills.data ?? []) as SkillRow[]).filter((s) => s.group_id === g.id);
            return (
              <section key={g.id} className="card p-5">
                <GroupForm g={g} />
                <ul className="mt-5 grid gap-3 border-t border-border pt-5">
                  {items.map((s) => (
                    <li key={s.id}>
                      <SkillForm s={s} groupId={g.id} badge={g.kind === "badges"} />
                    </li>
                  ))}
                  <li>
                    <SkillForm groupId={g.id} badge={g.kind === "badges"} />
                  </li>
                </ul>
                <form action={deleteSkillGroup} className="mt-4">
                  <input type="hidden" name="id" value={g.id} />
                  <ConfirmButton message={`Supprimer le groupe « ${g.title} » et ses ${items.length} éléments ?`}>Supprimer le groupe</ConfirmButton>
                </form>
              </section>
            );
          })}
          <section className="card p-5">
            <h2 className="mb-3 font-semibold">Nouveau groupe</h2>
            <GroupForm />
          </section>
        </div>
      )}
    </>
  );
}

function GroupForm({ g }: { g?: Group }) {
  return (
    <form action={saveSkillGroup} className="flex flex-wrap items-end gap-3">
      {g && <input type="hidden" name="id" value={g.id} />}
      <Field label="Titre du groupe" className="min-w-56 flex-1">
        <input name="title" defaultValue={g?.title} required className={`input ${g ? "font-semibold" : ""}`} />
      </Field>
      <Field label="Affichage">
        <select name="kind" defaultValue={g?.kind ?? "stack"} className="input">
          {KINDS.map(([k, l]) => (
            <option key={k} value={k}>
              {l}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Ordre" className="w-20">
        <input name="sort_order" type="number" defaultValue={g?.sort_order ?? 0} className="input" />
      </Field>
      <SubmitButton className={g ? "btn-secondary" : "btn-primary"}>{g ? "Enregistrer" : "Créer le groupe"}</SubmitButton>
    </form>
  );
}

function SkillForm({ s, groupId, badge }: { s?: SkillRow; groupId: number; badge: boolean }) {
  const skill = s && {
    name: s.name,
    si: s.si ?? undefined,
    icon: s.icon_path ?? undefined,
    svg: s.icon_svg ? { path: s.icon_svg, hex: s.icon_hex ?? "192730" } : undefined,
  };
  return (
    <div className="flex flex-wrap items-end gap-3">
      {!badge && (
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-white p-1.5" title="Aperçu du logo">
          {skill ? <TechLogo skill={skill} /> : <span className="text-lg text-muted">+</span>}
        </span>
      )}
      <form action={saveSkill} className="flex flex-1 flex-wrap items-end gap-3">
        {s && <input type="hidden" name="id" value={s.id} />}
        <input type="hidden" name="group_id" value={groupId} />
        <Field label={s ? "Nom" : "Ajouter"} className="min-w-40 flex-1">
          <input name="name" defaultValue={s?.name} required className="input" />
        </Field>
        {!badge && (
          <>
            <Field label="Logo simple-icons" className="w-36">
              <input name="si" defaultValue={s?.si ?? ""} className="input" placeholder="react" />
            </Field>
            <Field label="Précision" className="w-40">
              <input name="note" defaultValue={s?.note ?? ""} className="input" />
            </Field>
            <input type="hidden" name="icon_path" value={s?.icon_path ?? ""} />
          </>
        )}
        <Field label="Ordre" className="w-20">
          <input name="sort_order" type="number" defaultValue={s?.sort_order ?? 0} className="input" />
        </Field>
        <SubmitButton className={s ? "btn-secondary" : "btn-primary"}>{s ? "OK" : "Ajouter"}</SubmitButton>
      </form>
      {s && !badge && <ImageUploader folder="skills" label="Image" hint={false} onUploaded={setSkillIcon.bind(null, s.id)} />}
      {s && (
        <form action={deleteSkill}>
          <input type="hidden" name="id" value={s.id} />
          <ConfirmButton className="btn-danger px-3" message={`Supprimer « ${s.name} » ?`}>
            ✕
          </ConfirmButton>
        </form>
      )}
    </div>
  );
}
