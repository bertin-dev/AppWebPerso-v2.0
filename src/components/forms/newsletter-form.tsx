"use client";

import { useActionState } from "react";
import { useTrackSuccess } from "@/lib/track";
import { subscribeNewsletter } from "@/app/actions";
import { initialFormState } from "@/lib/form-state";
import { BotTrap, FormMessage } from "../form-bits";

export function NewsletterForm() {
  const [state, action, pending] = useActionState(subscribeNewsletter, initialFormState);
  useTrackSuccess(state.ok, "Inscription newsletter");
  if (state.ok) return <FormMessage state={state} />;
  return (
    <form action={action} className="relative grid gap-2">
      <BotTrap />
      <label htmlFor="newsletter-email" className="text-sm text-muted">
        Recevoir les nouveaux articles par e-mail
      </label>
      <div className="flex gap-2">
        <input id="newsletter-email" name="email" type="email" required placeholder="vous@exemple.com" className="input" autoComplete="email" />
        <button className="btn-primary shrink-0" disabled={pending}>
          {pending ? "…" : "S'inscrire"}
        </button>
      </div>
      <FormMessage state={state} />
    </form>
  );
}
