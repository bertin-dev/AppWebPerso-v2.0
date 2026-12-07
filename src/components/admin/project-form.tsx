import { saveProject } from "@/app/admin/actions";
import { PLATFORMS } from "@/lib/site";
import type { Project } from "@/lib/types";
import { SubmitButton } from "./confirm-button";
import { Field } from "./ui";

const TEXT_FIELDS: [keyof Project, string, string?][] = [
  ["company", "Client / structure"],
  ["client_type", "Type de client", "Particulier, Entreprise, Église…"],
  ["activity", "Secteur d'activité"],
  ["city", "Ville"],
  ["position", "Poste occupé"],
  ["department", "Service / département"],
  ["languages", "Langages", "C#, Java, PHP…"],
  ["frameworks", "Frameworks"],
  ["tools", "Outils"],
  ["ide", "IDE"],
  ["dbms", "Base de données"],
  ["analysis_method", "Méthode d'analyse", "UML, Merise…"],
  ["architecture", "Architecture", "MVC, MVVM…"],
  ["deployment", "Déploiement"],
  ["url", "Lien du projet"],
  ["source_url", "Code source (URL)"],
];

export function ProjectForm({ project }: { project?: Project }) {
  return (
    <form action={saveProject} className="grid gap-6">
      {project && <input type="hidden" name="id" value={project.id} />}
      <div className="card grid gap-4 p-5 md:grid-cols-2">
        <Field label="Titre *" className="md:col-span-2">
          <input name="title" required defaultValue={project?.title} className="input" />
        </Field>
        <Field label="Slug (URL)" hint="Laisser vide pour le générer depuis le titre.">
          <input name="slug" defaultValue={project?.slug} className="input" />
        </Field>
        <Field label="Date de début">
          <input name="started_on" type="date" defaultValue={project?.started_on ?? ""} className="input" />
        </Field>
        <Field label="Plateforme">
          <select name="platform" defaultValue={project?.platform ?? "web"} className="input">
            {Object.entries(PLATFORMS).map(([k, p]) => (
              <option key={k} value={k}>
                {p.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Cadre">
          <select name="kind" defaultValue={project?.kind ?? "freelance"} className="input">
            <option value="freelance">Freelance</option>
            <option value="entreprise">Entreprise</option>
          </select>
        </Field>
        <Field label="Description / travaux effectués" className="md:col-span-2">
          <textarea name="description" rows={8} defaultValue={project?.description} className="input" />
        </Field>
        <Field label="Fonctionnalités" hint="Une par ligne." className="md:col-span-2">
          <textarea name="features" rows={6} defaultValue={project?.features.join("\n")} className="input" />
        </Field>
      </div>

      <div className="card grid gap-4 p-5">
        <div>
          <h2 className="font-semibold">Étude de cas</h2>
          <p className="text-xs text-muted">Facultatif : affichée en haut de la page du projet si au moins un champ est rempli.</p>
        </div>
        <Field label="Le défi" hint="Le contexte et le problème du client.">
          <textarea name="challenge" rows={3} defaultValue={project?.challenge ?? ""} className="input" />
        </Field>
        <Field label="La solution" hint="Ce qui a été conçu et mis en place.">
          <textarea name="solution" rows={3} defaultValue={project?.solution ?? ""} className="input" />
        </Field>
        <Field label="Les résultats" hint="Un résultat par ligne, chiffré si possible : « -40 % de temps de saisie », « 3 entreprises équipées »…">
          <textarea name="results" rows={4} defaultValue={project?.results ?? ""} className="input" />
        </Field>
      </div>

      <div className="card grid gap-4 p-5 md:grid-cols-2">
        <h2 className="font-semibold md:col-span-2">Référencement (Google)</h2>
        <Field label="Titre SEO" hint="≈ 60 caractères. Vide = titre du projet.">
          <input name="seo_title" maxLength={70} defaultValue={project?.seo_title ?? ""} className="input" />
        </Field>
        <Field label="Description SEO" hint="≈ 155 caractères. Vide = début de la description.">
          <textarea name="seo_description" maxLength={170} rows={2} defaultValue={project?.seo_description ?? ""} className="input" />
        </Field>
      </div>

      <div className="card grid gap-4 p-5 md:grid-cols-2">
        <h2 className="font-semibold md:col-span-2">Fiche technique</h2>
        {TEXT_FIELDS.map(([key, label, hint]) => (
          <Field key={key} label={label} hint={hint}>
            <input name={key} defaultValue={(project?.[key] as string | null) ?? ""} className="input" />
          </Field>
        ))}
        <Field label="Taille (Mo)">
          <input name="size_mb" inputMode="decimal" defaultValue={project?.size_mb ?? ""} className="input" />
        </Field>
        <Field label="Ordre d'affichage" hint="À date égale, plus petit = en premier.">
          <input name="sort_order" type="number" defaultValue={project?.sort_order ?? 0} className="input" />
        </Field>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="published" defaultChecked={project?.published ?? true} className="size-4" />
          Publié sur le site
        </label>
        <SubmitButton>{project ? "Enregistrer" : "Créer le projet"}</SubmitButton>
      </div>
    </form>
  );
}
