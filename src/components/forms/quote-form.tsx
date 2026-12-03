"use client";

import { useActionState, useState } from "react";
import { requestQuote } from "@/app/actions";
import type { QuoteCatalog } from "@/lib/data";
import { initialFormState } from "@/lib/form-state";
import type { Platform } from "@/lib/site";
import { BotTrap, Field, FormMessage } from "../form-bits";

export function QuoteForm({ platform, catalog }: { platform: Platform; catalog: QuoteCatalog }) {
  const [state, action, pending] = useActionState(requestQuote, initialFormState);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const e = state.errors ?? {};

  if (state.ok) return <FormMessage state={state} />;

  const toggle = (id: number) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <form action={action} className="relative grid gap-8" noValidate>
      <BotTrap />
      <input type="hidden" name="platform" value={platform} />

      {catalog.length > 0 && (
        <fieldset className="grid gap-4">
          <legend className="mb-2 text-lg font-semibold">
            1. Fonctionnalités souhaitées <span className="text-sm font-normal text-muted">({selected.size} sélectionnée(s), facultatif)</span>
          </legend>
          {catalog.map(({ category, modules }) => (
            <details key={category.id} className="card group open:shadow-sm">
              <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 font-medium">
                <span>{category.name}</span>
                <span className="text-sm text-muted">
                  {modules.filter((m) => selected.has(m.id)).length}/{modules.length}
                  <span className="ml-2 inline-block transition-transform group-open:rotate-180" aria-hidden>
                    ▾
                  </span>
                </span>
              </summary>
              <ul className="grid gap-1 border-t border-border p-2 sm:grid-cols-2">
                {modules.map((m) => (
                  <li key={m.id}>
                    <label className="flex cursor-pointer gap-3 rounded-lg p-2 hover:bg-surface-2">
                      <input
                        type="checkbox"
                        name="modules"
                        value={m.id}
                        checked={selected.has(m.id)}
                        onChange={() => toggle(m.id)}
                        className="mt-1 size-4 accent-[var(--brand)]"
                      />
                      <span>
                        <span className="block text-sm font-medium">{m.title}</span>
                        {m.description && <span className="block text-xs text-muted">{m.description}</span>}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </fieldset>
      )}

      <fieldset className="grid gap-4">
        <legend className="mb-2 text-lg font-semibold">{catalog.length > 0 ? "2. " : ""}Votre projet</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nom" name="q-name" error={e.name} required>
            <input id="q-name" name="name" className="input" autoComplete="name" required />
          </Field>
          <Field label="E-mail" name="q-email" error={e.email} required>
            <input id="q-email" name="email" type="email" className="input" autoComplete="email" required />
          </Field>
          <Field label="Téléphone" name="q-phone" error={e.phone}>
            <input id="q-phone" name="phone" type="tel" className="input" autoComplete="tel" />
          </Field>
          <Field label="Entreprise / organisation" name="q-company" error={e.company}>
            <input id="q-company" name="company" className="input" autoComplete="organization" />
          </Field>
          <Field label="Budget indicatif" name="q-budget" error={e.budget}>
            <input id="q-budget" name="budget" className="input" placeholder="ex. 500 000 FCFA" />
          </Field>
          <Field label="Délai souhaité" name="q-deadline" error={e.deadline}>
            <input id="q-deadline" name="deadline" className="input" placeholder="ex. 2 mois" />
          </Field>
        </div>
        <Field label="Description du projet" name="q-message" error={e.message} required>
          <textarea id="q-message" name="message" rows={6} className="input" required placeholder="Objectifs, public visé, fonctionnalités clés, existant…" />
        </Field>
      </fieldset>

      <FormMessage state={state} />
      <div>
        <button className="btn-primary" disabled={pending}>
          {pending ? "Envoi…" : "Envoyer ma demande de devis"}
        </button>
        <p className="mt-2 text-xs text-muted">Devis gratuit et sans engagement, établi sur mesure après échange.</p>
      </div>
    </form>
  );
}
