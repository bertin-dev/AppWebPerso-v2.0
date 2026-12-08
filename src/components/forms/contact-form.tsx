"use client";

import { useActionState } from "react";
import { useTrackSuccess } from "@/lib/track";
import { sendContact } from "@/app/actions";
import { initialFormState } from "@/lib/form-state";
import { IconArrowRight } from "../icons";
import { BotTrap, Field, FormMessage, SuccessPanel } from "../form-bits";

export function ContactForm() {
  const [state, action, pending] = useActionState(sendContact, initialFormState);
  useTrackSuccess(state.ok, "Message envoyé");
  const e = state.errors ?? {};
  if (state.ok) return <SuccessPanel title="Message envoyé !" message={state.message} />;
  return (
    <form action={action} className="relative grid gap-4" noValidate>
      <BotTrap />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nom" name="name" error={e.name} required>
          <input id="name" name="name" className="input" autoComplete="name" required aria-invalid={!!e.name} />
        </Field>
        <Field label="E-mail" name="email" error={e.email} required>
          <input id="email" name="email" type="email" className="input" autoComplete="email" required aria-invalid={!!e.email} />
        </Field>
      </div>
      <Field label="Sujet" name="subject" error={e.subject}>
        <input id="subject" name="subject" className="input" />
      </Field>
      <Field label="Message" name="message" error={e.message} required hint="Pour un devis précis, détaillez au maximum le fonctionnement de votre projet.">
        <textarea id="message" name="message" rows={7} className="input" required aria-invalid={!!e.message} />
      </Field>
      <FormMessage state={state} />
      <div>
        <button className="btn-primary px-6 py-3" disabled={pending}>
          {pending ? "Envoi…" : "Envoyer le message"} <IconArrowRight className="size-4" />
        </button>
      </div>
    </form>
  );
}
