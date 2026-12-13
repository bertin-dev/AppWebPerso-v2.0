"use client";

import { useEffect, useMemo, useState } from "react";
import { saveBusinessCard } from "@/app/admin/actions";
import { CARD_TEMPLATES, type CardDesign, type CardTemplate, QR_TARGETS } from "@/lib/cards-shared";
import { SubmitButton } from "./confirm-button";
import { Field } from "./ui";

const SWATCHES = ["#2487c7", "#0ea5e9", "#16a34a", "#ff7900", "#dc2626", "#7c3aed", "#b7791f", "#111827"];

export type DesignerValues = CardDesign & { id?: number; label: string; published: boolean; featured: boolean; sort_order: number };

const encode = (v: object) => {
  const bytes = new TextEncoder().encode(JSON.stringify(v));
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const previewUrl = (v: CardDesign, face: "recto" | "verso") => `/admin/cartes/apercu?face=${face}&d=${encode(v)}`;

/** Formulaire de la carte avec aperçu recto / verso en direct et choix du modèle. */
export function CardDesigner({ initial }: { initial: DesignerValues }) {
  const [v, setV] = useState(initial);
  const [debounced, setDebounced] = useState(initial);
  const [loading, setLoading] = useState({ recto: true, verso: true });
  const [rawExpertises, setRawExpertises] = useState(initial.expertises.join("\n"));
  const [rawTech, setRawTech] = useState(initial.tech_stack.join(", "));
  const rich = CARD_TEMPLATES[v.template].rich;

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(v);
      setLoading({ recto: true, verso: true });
    }, 450);
    return () => clearTimeout(t);
  }, [v]);

  const set = <K extends keyof DesignerValues>(k: K, value: DesignerValues[K]) => setV((o) => ({ ...o, [k]: value }));
  const text = (k: keyof DesignerValues) => ({
    name: k,
    value: (v[k] as string | null) ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k, e.target.value as never),
  });
  const design = useMemo(() => {
    const { label: _l, published: _p, featured: _f, sort_order: _s, id: _i, ...d } = debounced;
    void [_l, _p, _f, _s, _i];
    return d;
  }, [debounced]);
  const recto = previewUrl(design, "recto");
  const verso = previewUrl(design, "verso");

  return (
    <form action={saveBusinessCard} className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      {v.id && <input type="hidden" name="id" value={v.id} />}

      <div className="grid content-start gap-6">
        <fieldset>
          <legend className="label">Modèle</legend>
          <p className="mt-1 text-xs text-muted">Changer de modèle applique sa couleur ; vous pouvez ensuite la modifier.</p>
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {(Object.entries(CARD_TEMPLATES) as [CardTemplate, (typeof CARD_TEMPLATES)[CardTemplate]][]).map(([key, t]) => (
              <label
                key={key}
                className={`cursor-pointer rounded-lg border p-2 transition ${v.template === key ? "border-brand ring-2 ring-brand/40" : "border-border hover:border-brand/50"}`}
              >
                <input type="radio" name="template" value={key} checked={v.template === key} onChange={() => setV((o) => ({ ...o, template: key, accent: CARD_TEMPLATES[key].accent }))} className="sr-only" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={previewUrl({ ...design, template: key }, "recto")} alt="" className="aspect-[85/55] w-full rounded bg-black/10 object-cover" loading="lazy" />
                <span className="mt-1.5 block text-sm font-medium">{t.label}</span>
                <span className="block text-xs text-muted">{t.description}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nom et prénom">
            <input {...text("full_name")} required maxLength={60} className="input" />
          </Field>
          <Field label="Fonction" hint={rich ? "1re ligne du titre." : undefined}>
            <input {...text("job_title")} maxLength={60} className="input" />
          </Field>
          {rich && (
            <>
              <Field label="Fonction, 2e ligne" hint="Ex. Web & Mobile.">
                <input {...text("job_subtitle")} maxLength={60} className="input" />
              </Field>
              <Field label="Badge d'expérience" hint="Ex. 10 ans d'expérience.">
                <input {...text("experience_badge")} maxLength={40} className="input" />
              </Field>
              <Field label="Slogan (recto)" hint="Ex. Innover • Développer • Accompagner." className="sm:col-span-2">
                <input {...text("motto")} maxLength={90} className="input" />
              </Field>
            </>
          )}
          <Field label={rich ? "Phrase du verso (bandeau du bas)" : "Phrase d'accroche (verso)"} className="sm:col-span-2">
            <input {...text("tagline")} maxLength={140} className="input" />
          </Field>
          {rich && (
            <>
              <Field label="Titre de la liste" hint="Ex. Mes expertises, Mes compétences clés.">
                <input {...text("expertise_title")} maxLength={40} className="input" />
              </Field>
              <Field label="Technologies (modèle Tech)" hint="Séparées par des virgules : Flutter, .NET, PHP, Laravel, DevOps…">
                <input
                  name="tech_stack"
                  value={rawTech}
                  onChange={(e) => {
                    setRawTech(e.target.value);
                    set("tech_stack", e.target.value.split(",").map((x) => x.trim()).filter(Boolean).slice(0, 7));
                  }}
                  className="input"
                />
              </Field>
              <Field label="Expertises (verso)" hint="Une par ligne, 8 au maximum." className="sm:col-span-2">
                <textarea
                  name="expertises"
                  rows={5}
                  value={rawExpertises}
                  onChange={(e) => {
                    setRawExpertises(e.target.value);
                    set("expertises", e.target.value.split(/\r?\n/).map((x) => x.trim()).filter(Boolean).slice(0, 8));
                  }}
                  className="input"
                />
              </Field>
              <Field label="Logo (adresse https, facultatif)" hint="PNG ou JPEG. Vide = monogramme dessiné à partir de vos initiales." className="sm:col-span-2">
                <input {...text("logo_url")} type="url" className="input" placeholder="https://…" />
              </Field>
            </>
          )}
          <Field label="Téléphone">
            <input {...text("phone")} className="input" />
          </Field>
          <Field label="E-mail">
            <input {...text("email")} type="email" className="input" />
          </Field>
          <Field label="Site web">
            <input {...text("website")} className="input" placeholder="monsite.com" />
          </Field>
          <Field label="Ville / pays">
            <input {...text("location")} className="input" />
          </Field>
          <Field label="LinkedIn" hint="Identifiant ou adresse du profil.">
            <input {...text("linkedin")} className="input" />
          </Field>
          <Field label="GitHub" hint="Identifiant ou adresse du profil.">
            <input {...text("github")} className="input" />
          </Field>
        </div>
        <p className="-mt-3 text-xs text-muted">Le recto affiche au plus 4 ou 5 coordonnées, dans l&apos;ordre ci-dessus : laissez vides celles dont vous n&apos;avez pas besoin.</p>

        <fieldset>
          <legend className="label">Couleur principale</legend>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {SWATCHES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => set("accent", c)}
                className={`size-8 rounded-full border-2 transition ${v.accent.toLowerCase() === c ? "scale-110 border-white ring-2 ring-brand" : "border-transparent"}`}
                style={{ background: c }}
                aria-label={`Couleur ${c}`}
              />
            ))}
            <input type="color" name="accent" value={v.accent} onChange={(e) => set("accent", e.target.value)} className="h-8 w-12 cursor-pointer rounded border border-border bg-transparent" aria-label="Couleur personnalisée" />
            <span className="font-mono text-xs text-muted">{v.accent}</span>
          </div>
        </fieldset>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="show_photo" checked={v.show_photo} onChange={(e) => set("show_photo", e.target.checked)} className="size-4" /> Afficher ma photo
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="phone_whatsapp" checked={v.phone_whatsapp} onChange={(e) => set("phone_whatsapp", e.target.checked)} className="size-4" /> Icône WhatsApp à côté du numéro
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="show_qr" checked={v.show_qr} onChange={(e) => set("show_qr", e.target.checked)} className="size-4" /> Afficher un QR code
          </label>
          {(v.show_photo || v.template === "portrait" || v.template === "violet") && (
            <Field label="Photo (adresse https, facultatif)" hint="Vide = votre portrait de la page À propos. JPEG ou PNG." className="sm:col-span-2">
              <input {...text("photo_url")} type="url" className="input" placeholder="https://…" />
            </Field>
          )}
          {v.show_qr && (
            <Field label="Le QR code mène vers" className="sm:col-span-2">
              <select name="qr_target" value={v.qr_target} onChange={(e) => set("qr_target", e.target.value as DesignerValues["qr_target"])} className="input">
                {Object.entries(QR_TARGETS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
          )}
        </div>

        <div className="grid gap-3 rounded-lg border border-border p-4 sm:grid-cols-2">
          <Field label="Nom interne" hint="Pour vous y retrouver (non affiché).">
            <input {...text("label")} className="input" />
          </Field>
          <Field label="Ordre">
            <input name="sort_order" type="number" value={v.sort_order} onChange={(e) => set("sort_order", Number(e.target.value))} className="input" />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="published" checked={v.published} onChange={(e) => set("published", e.target.checked)} className="size-4" /> Publiée (téléchargeable sur /carte)
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="featured" checked={v.featured} onChange={(e) => set("featured", e.target.checked)} className="size-4" /> Mise en avant (accueil et À propos)
          </label>
        </div>

        <div className="flex flex-wrap gap-3">
          <SubmitButton>{v.id ? "Enregistrer la carte" : "Créer la carte"}</SubmitButton>
        </div>
      </div>

      <div className="grid content-start gap-4 xl:sticky xl:top-6">
        <p className="label">Aperçu (85 × 55 mm, 300 dpi)</p>
        {(["recto", "verso"] as const).map((face) => (
          <figure key={face} className="grid gap-1.5">
            <div className="relative overflow-hidden rounded-xl shadow-lg ring-1 ring-black/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={face === "recto" ? recto : verso}
                alt={`Aperçu ${face}`}
                width={1004}
                height={650}
                onLoad={() => setLoading((l) => ({ ...l, [face]: false }))}
                className={`block aspect-[85/55] w-full bg-black/10 transition-opacity ${loading[face] ? "opacity-60" : ""}`}
              />
            </div>
            <figcaption className="text-xs text-muted capitalize">{face}</figcaption>
          </figure>
        ))}
      </div>
    </form>
  );
}
