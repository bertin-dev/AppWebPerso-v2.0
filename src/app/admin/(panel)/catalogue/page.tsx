import { deleteModule, saveModule, saveService } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin";
import { PLATFORMS, type Platform } from "@/lib/site";
import type { QuoteModule, QuoteModuleCategory, Service } from "@/lib/types";
import { ConfirmButton, SubmitButton } from "@/components/admin/confirm-button";
import { AdminTitle, Field } from "@/components/admin/ui";

type ModuleRow = QuoteModule & { quote_module_platforms: { platform: Platform }[] };
const PLATFORM_KEYS = Object.keys(PLATFORMS) as Platform[];

function ModuleFields({ m, categories }: { m?: ModuleRow; categories: QuoteModuleCategory[] }) {
  const platforms = new Set(m?.quote_module_platforms.map((p) => p.platform) ?? PLATFORM_KEYS);
  return (
    <>
      {m && <input type="hidden" name="id" value={m.id} />}
      <div className="grid gap-3 sm:grid-cols-[1fr_14rem_10rem]">
        <Field label="Intitulé"><input name="title" defaultValue={m?.title} required className="input" /></Field>
        <Field label="Catégorie">
          <select name="category_id" defaultValue={m?.category_id} required className="input">
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Prix indicatif (FCFA)">
          <input name="indicative_price" type="number" min={0} step={500} defaultValue={m?.indicative_price ?? ""} className="input" />
        </Field>
      </div>
      <Field label="Description"><textarea name="description" defaultValue={m?.description} rows={2} className="input" /></Field>
      <div className="flex flex-wrap items-center gap-4 text-sm">
        {PLATFORM_KEYS.map((p) => (
          <label key={p} className="flex items-center gap-1.5">
            <input type="checkbox" name="platforms" value={p} defaultChecked={platforms.has(p)} /> {PLATFORMS[p].label}
          </label>
        ))}
        <label className="flex items-center gap-1.5">
          <input type="checkbox" name="active" defaultChecked={m?.active ?? true} /> Actif
        </label>
      </div>
    </>
  );
}

export default async function AdminCataloguePage({ searchParams }: PageProps<"/admin/catalogue">) {
  const { db } = await requireAdmin();
  const sp = await searchParams;
  const catFilter = Number(sp.categorie) || null;
  const [{ data: services }, { data: cats }, { data: mods }] = await Promise.all([
    db.from("services").select("*").order("sort_order"),
    db.from("quote_module_categories").select("*").order("sort_order"),
    db.from("quote_modules").select("*, quote_module_platforms(platform)").order("title"),
  ]);
  const categories = (cats ?? []) as QuoteModuleCategory[];
  const modules = ((mods ?? []) as ModuleRow[]).filter((m) => !catFilter || m.category_id === catFilter);

  return (
    <>
      <AdminTitle title="Services & catalogue">
        Textes des pages Services et fonctionnalités proposées dans le formulaire de demande de devis.
      </AdminTitle>

      <section className="mb-10">
        <h2 className="mb-4 text-lg font-semibold">Services</h2>
        <div className="grid gap-4">
          {((services ?? []) as Service[]).map((s) => (
            <form key={s.id} action={saveService} className="card grid gap-3 p-5">
              <input type="hidden" name="id" value={s.id} />
              <p className="eyebrow">{PLATFORMS[s.platform]?.label ?? s.platform}</p>
              <Field label="Titre"><input name="title" defaultValue={s.title} required className="input" /></Field>
              <Field label="Description (Markdown)"><textarea name="description" defaultValue={s.description} rows={5} className="input font-mono text-sm" /></Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Technologie"><input name="technology" defaultValue={s.technology ?? ""} className="input" /></Field>
                <Field label="Version"><input name="technology_version" defaultValue={s.technology_version ?? ""} className="input" /></Field>
              </div>
              <SubmitButton className="btn-secondary w-fit">Enregistrer</SubmitButton>
            </form>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold">Fonctionnalités du devis ({modules.length})</h2>
        <nav className="mb-4 flex flex-wrap gap-2" aria-label="Filtrer par catégorie">
          <a href="/admin/catalogue" aria-current={!catFilter ? "page" : undefined} className="chip aria-[current=page]:bg-brand aria-[current=page]:text-white">
            Toutes
          </a>
          {categories.map((c) => (
            <a
              key={c.id}
              href={`/admin/catalogue?categorie=${c.id}`}
              aria-current={catFilter === c.id ? "page" : undefined}
              className="chip aria-[current=page]:bg-brand aria-[current=page]:text-white"
            >
              {c.name}
            </a>
          ))}
        </nav>

        <details className="card mb-6 p-5">
          <summary className="cursor-pointer font-medium text-brand">+ Nouvelle fonctionnalité</summary>
          <form action={saveModule} className="mt-4 grid gap-3">
            <ModuleFields categories={categories} />
            <SubmitButton className="w-fit">Ajouter</SubmitButton>
          </form>
        </details>

        <ul className="grid gap-3">
          {modules.map((m) => (
            <li key={m.id} className={`card p-4 ${m.active ? "" : "opacity-60"}`}>
              <details>
                <summary className="flex cursor-pointer flex-wrap justify-between gap-2">
                  <span className="font-medium">{m.title}</span>
                  <span className="text-sm text-muted">
                    {m.indicative_price ? `${new Intl.NumberFormat("fr-FR").format(m.indicative_price)} FCFA` : "—"}
                    {" · "}
                    {m.quote_module_platforms.map((p) => PLATFORMS[p.platform]?.short ?? p.platform).join(", ") || "aucune plateforme"}
                    {!m.active && " · inactif"}
                  </span>
                </summary>
                <form action={saveModule} className="mt-4 grid gap-3">
                  <ModuleFields m={m} categories={categories} />
                  <SubmitButton className="btn-secondary w-fit">Enregistrer</SubmitButton>
                </form>
                <form action={deleteModule} className="mt-2">
                  <input type="hidden" name="id" value={m.id} />
                  <ConfirmButton message="Supprimer cette fonctionnalité ? (si elle figure dans un devis, elle sera seulement désactivée)">
                    Supprimer
                  </ConfirmButton>
                </form>
              </details>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
