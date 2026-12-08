"use client";

import { useActionState, useState } from "react";
import { useTrackSuccess } from "@/lib/track";
import { submitTestimonial } from "@/app/actions";
import { initialFormState } from "@/lib/form-state";
import { IconArrowRight } from "../icons";
import { BotTrap, Field, FormMessage, SuccessPanel } from "../form-bits";

export function TestimonialForm() {
  const [state, action, pending] = useActionState(submitTestimonial, initialFormState);
  useTrackSuccess(state.ok, "Témoignage envoyé");
  const [rating, setRating] = useState(5);
  const e = state.errors ?? {};
  if (state.ok) return <SuccessPanel title="Merci !" message={state.message} />;
  return (
    <form action={action} className="relative grid gap-4" noValidate>
      <BotTrap />
      <fieldset>
        <legend className="label">Votre note</legend>
        <div className="flex gap-1" role="radiogroup" aria-label="Note sur 5">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer text-3xl leading-none transition hover:scale-110" title={`${n} sur 5`}>
              <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" />
              <span aria-hidden className={n <= rating ? "text-[#f5b301]" : "text-[#555]"}>
                ★
              </span>
              <span className="sr-only">{n} étoile{n > 1 ? "s" : ""}</span>
            </label>
          ))}
        </div>
        {e.rating && <p className="field-error">{e.rating}</p>}
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nom" name="author" error={e.author} required>
          <input id="author" name="author" className="input" autoComplete="name" required aria-invalid={!!e.author} />
        </Field>
        <Field label="E-mail" name="email" error={e.email} hint="Jamais publié.">
          <input id="email" name="email" type="email" className="input" autoComplete="email" aria-invalid={!!e.email} />
        </Field>
        <Field label="Fonction" name="role" error={e.role}>
          <input id="role" name="role" className="input" placeholder="Directeur, CTO…" />
        </Field>
        <Field label="Entreprise" name="company" error={e.company}>
          <input id="company" name="company" className="input" autoComplete="organization" />
        </Field>
      </div>
      <Field label="Projet concerné" name="project" error={e.project}>
        <input id="project" name="project" className="input" />
      </Field>
      <Field label="Votre avis" name="content" error={e.content} required>
        <textarea id="content" name="content" rows={5} className="input" required aria-invalid={!!e.content} />
      </Field>
      <FormMessage state={state} />
      <div>
        <button className="btn-primary px-6 py-3" disabled={pending}>
          {pending ? "Envoi…" : "Publier mon avis"} <IconArrowRight className="size-4" />
        </button>
      </div>
    </form>
  );
}
