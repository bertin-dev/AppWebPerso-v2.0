"use client";

import Link from "next/link";
import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { useTrackSuccess } from "@/lib/track";
import { requestQuote } from "@/app/actions";
import type { QuoteCatalog } from "@/lib/data";
import { initialFormState } from "@/lib/form-state";
import { PLATFORMS, type Platform } from "@/lib/site";
import { IconArrowLeft, IconArrowRight, IconCheck, IconSearch } from "../icons";
import { BotTrap, Field, FormMessage, SuccessPanel } from "../form-bits";

const BUDGETS = ["< 500 000 FCFA", "500 000 – 1 500 000 FCFA", "1,5 – 5 M FCFA", "> 5 M FCFA"];
const DEADLINES = ["Urgent (< 1 mois)", "1 à 3 mois", "3 à 6 mois", "Pas de contrainte"];
const norm = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Champs par étape : sert à revenir sur l'étape fautive après une erreur serveur. */
const STEP_FIELDS = [["modules"], ["message", "budget", "deadline"], ["name", "email", "phone", "company"]];

/** Demande de devis en 3 étapes : fonctionnalités → projet → coordonnées. */
export function QuoteForm({ platform, catalog }: { platform: Platform; catalog: QuoteCatalog }) {
  const [state, action, pending] = useActionState(requestQuote, initialFormState);
  useTrackSuccess(state.ok, "Devis envoyé", { plateforme: platform });
  const hasCatalog = catalog.length > 0;
  const steps = [...(hasCatalog ? ["Fonctionnalités"] : []), "Votre projet", "Coordonnées"];
  const offset = hasCatalog ? 0 : 1; // index logique (0 = fonctionnalités)
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [query, setQuery] = useState("");
  const [budget, setBudget] = useState("");
  const [deadline, setDeadline] = useState("");
  const [message, setMessage] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const e = state.errors ?? {};

  // Après une erreur serveur, revenir à la première étape concernée.
  useEffect(() => {
    if (!state.errors) return;
    const first = STEP_FIELDS.findIndex((fields) => fields.some((f) => state.errors?.[f]));
    if (first >= 0) setStep(Math.max(0, first - offset)); // eslint-disable-line react-hooks/set-state-in-effect
  }, [state, offset]);

  const q = norm(query.trim());
  const visible = useMemo(
    () => new Set(catalog.flatMap((g) => g.modules).filter((m) => !q || norm(`${m.title} ${m.description ?? ""}`).includes(q)).map((m) => m.id)),
    [catalog, q],
  );

  if (state.ok) {
    return (
      <SuccessPanel title="Demande envoyée !" message={state.message}>
        <Link href="/portfolio" className="btn-secondary">
          Voir mes réalisations
        </Link>
      </SuccessPanel>
    );
  }

  const toggle = (id: number) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const go = (to: number) => {
    setLocalError(null);
    if (to > step && step + offset === 1 && message.trim().length < 20) {
      setLocalError("Décrivez votre projet en quelques phrases (20 caractères minimum).");
      return;
    }
    setStep(to);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const logical = step + offset;
  const last = step === steps.length - 1;

  return (
    <form action={action} className="relative" noValidate>
      <BotTrap />
      <input type="hidden" name="platform" value={platform} />

      {/* Progression */}
      <div ref={top} className="scroll-mt-24">
        <ol className="grid gap-2" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
          {steps.map((label, i) => (
            <li key={label}>
              <button
                type="button"
                disabled={i > step}
                onClick={() => go(i)}
                aria-current={i === step ? "step" : undefined}
                className="group flex w-full flex-col gap-2 text-left disabled:cursor-default"
              >
                <span className="h-1 overflow-hidden rounded-full bg-navy/60">
                  <span className={`block h-full bg-[image:var(--gradient-brand)] transition-all duration-500 ${i <= step ? "w-full" : "w-0"}`} />
                </span>
                <span className={`flex items-center gap-2 text-xs ${i === step ? "text-white" : "text-muted"}`}>
                  <span className={`grid size-5 place-items-center rounded-full border font-mono text-[10px] ${i < step ? "border-brand bg-brand text-white" : "border-navy"}`}>
                    {i < step ? <IconCheck className="size-3" /> : i + 1}
                  </span>
                  <span className="hidden sm:inline">{label}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      {/* Étape : fonctionnalités */}
      {hasCatalog && (
        <fieldset hidden={logical !== 0} className="mt-8">
          <legend className="title-caps text-2xl">Quelles fonctionnalités vous intéressent ?</legend>
          <p className="mt-2 text-sm text-muted">Facultatif : cochez ce qui correspond à votre besoin, cela m&apos;aide à chiffrer précisément.</p>
          <label className="relative mt-6 block">
            <span className="sr-only">Filtrer les fonctionnalités</span>
            <IconSearch className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
            <input type="search" value={query} onChange={(ev) => setQuery(ev.target.value)} placeholder="Filtrer : paiement, connexion, export…" className="input pl-10" />
          </label>
          <div className="mt-4 grid gap-3">
            {catalog.map(({ category, modules }) => {
              const shown = modules.filter((m) => visible.has(m.id));
              const picked = modules.filter((m) => selected.has(m.id)).length;
              return (
                <details key={category.id} open={!!q && shown.length > 0} hidden={shown.length === 0} className="card group overflow-hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4">
                    <span className="font-bold text-white [font-variant:small-caps]">{category.name}</span>
                    <span className="flex items-center gap-3 text-sm text-muted">
                      {picked > 0 && <span className="chip">{picked} choisie{picked > 1 ? "s" : ""}</span>}
                      <span className="font-mono text-xs">{modules.length}</span>
                      <span aria-hidden className="transition-transform duration-300 group-open:rotate-90">
                        <IconArrowRight className="size-4" />
                      </span>
                    </span>
                  </summary>
                  <ul className="grid gap-1 border-t border-navy/70 p-2 sm:grid-cols-2">
                    {modules.map((m) => (
                      <li key={m.id} hidden={!visible.has(m.id)}>
                        <label className="flex cursor-pointer gap-3 rounded-lg p-2.5 transition hover:bg-white/5 has-checked:bg-brand/10">
                          <input type="checkbox" name="modules" value={m.id} checked={selected.has(m.id)} onChange={() => toggle(m.id)} className="mt-0.5 size-4 shrink-0 accent-[var(--brand)]" />
                          <span>
                            <span className="block text-sm font-medium text-text">{m.title}</span>
                            {m.description && <span className="block text-xs text-muted">{m.description}</span>}
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </details>
              );
            })}
            {visible.size === 0 && <p className="card p-6 text-center text-sm text-muted">Aucune fonctionnalité ne correspond à « {query} ».</p>}
          </div>
        </fieldset>
      )}

      {/* Étape : projet */}
      <fieldset hidden={logical !== 1} className="mt-8 grid gap-6">
        <legend className="title-caps text-2xl">Parlez-moi de votre projet</legend>
        <Field label="Description du projet" name="q-message" error={e.message ?? localError ?? undefined} required hint="Objectifs, public visé, fonctionnalités clés, existant…">
          <textarea
            id="q-message"
            name="message"
            rows={7}
            className="input"
            required
            value={message}
            onChange={(ev) => setMessage(ev.target.value)}
            placeholder="Ex. : une application de gestion de stock pour 3 boutiques, avec caisse et rapports mensuels…"
          />
        </Field>
        <p className="-mt-4 text-right font-mono text-[11px] text-muted">{message.trim().length} / 20 min.</p>
        <ChoiceField label="Budget indicatif" name="budget" options={BUDGETS} value={budget} onChange={setBudget} error={e.budget} />
        <ChoiceField label="Délai souhaité" name="deadline" options={DEADLINES} value={deadline} onChange={setDeadline} error={e.deadline} />
      </fieldset>

      {/* Étape : coordonnées */}
      <fieldset hidden={logical !== 2} className="mt-8 grid gap-6">
        <legend className="title-caps text-2xl">Où vous répondre ?</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nom" name="q-name" error={e.name} required>
            <input id="q-name" name="name" className="input" autoComplete="name" required />
          </Field>
          <Field label="E-mail" name="q-email" error={e.email} required>
            <input id="q-email" name="email" type="email" className="input" autoComplete="email" required />
          </Field>
          <Field label="Téléphone / WhatsApp" name="q-phone" error={e.phone}>
            <input id="q-phone" name="phone" type="tel" className="input" autoComplete="tel" />
          </Field>
          <Field label="Entreprise / organisation" name="q-company" error={e.company}>
            <input id="q-company" name="company" className="input" autoComplete="organization" />
          </Field>
        </div>
        <div className="card bg-grid p-5 text-sm">
          <p className="font-mono text-[10px] tracking-widest text-muted uppercase">Récapitulatif</p>
          <dl className="mt-3 grid gap-2 sm:grid-cols-2">
            <Recap label="Plateforme" value={PLATFORMS[platform].label} />
            {hasCatalog && <Recap label="Fonctionnalités" value={`${selected.size} sélectionnée(s)`} />}
            <Recap label="Budget" value={budget || "Non précisé"} />
            <Recap label="Délai" value={deadline || "Non précisé"} />
          </dl>
        </div>
      </fieldset>

      <div className="mt-6">
        <FormMessage state={state} />
      </div>

      {/* Navigation (barre collante) */}
      <div className="sticky bottom-4 z-10 mt-8 flex items-center justify-between gap-3 rounded-xl border border-navy bg-[var(--glass-strong)] p-3 shadow-[0_20px_40px_-20px_rgb(0_0_0/0.9)] backdrop-blur-xl">
        {step > 0 ? (
          <button type="button" onClick={() => go(step - 1)} className="btn-ghost">
            <IconArrowLeft className="size-4" /> Retour
          </button>
        ) : (
          <span className="px-2 text-sm text-muted">
            {hasCatalog ? (
              <>
                <span className="font-bold text-white">{selected.size}</span> fonctionnalité{selected.size > 1 ? "s" : ""} choisie{selected.size > 1 ? "s" : ""}
              </>
            ) : (
              "Devis gratuit et sans engagement"
            )}
          </span>
        )}
        {last ? (
          <button className="btn-primary px-6" disabled={pending}>
            {pending ? "Envoi…" : "Envoyer ma demande"} <IconArrowRight className="size-4" />
          </button>
        ) : (
          <button type="button" onClick={() => go(step + 1)} className="btn-primary px-6">
            Continuer <IconArrowRight className="size-4" />
          </button>
        )}
      </div>
    </form>
  );
}

function ChoiceField({
  label,
  name,
  options,
  value,
  onChange,
  error,
}: {
  label: string;
  name: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
  error?: string;
}) {
  return (
    <div>
      <label htmlFor={`q-${name}`} className="label">
        {label}
      </label>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={value === o}
            onClick={() => onChange(value === o ? "" : o)}
            className="rounded-full border border-navy bg-black/20 px-3.5 py-1.5 text-sm text-muted transition hover:border-brand/60 hover:text-white aria-pressed:border-brand aria-pressed:bg-brand/20 aria-pressed:text-white"
          >
            {o}
          </button>
        ))}
      </div>
      <input id={`q-${name}`} name={name} value={value} onChange={(ev) => onChange(ev.target.value)} placeholder="ou précisez…" className="input mt-2" maxLength={80} />
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

function Recap({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 border-b border-navy/50 pb-1.5">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right text-white">{value}</dd>
    </div>
  );
}
