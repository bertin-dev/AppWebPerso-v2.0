"use client";

import { useActionState } from "react";
import { signIn } from "../actions";
import { initialFormState } from "@/lib/form-state";
import { FormMessage } from "@/components/form-bits";

export function LoginFormClient({ next, denied }: { next: string; denied: boolean }) {
  const [state, action, pending] = useActionState(signIn, initialFormState);
  return (
    <form action={action} className="mt-6 grid gap-4">
      <input type="hidden" name="next" value={next} />
      {denied && !state.message && (
        <p role="alert" className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">
          Ce compte n&apos;a pas accès à l&apos;administration.
        </p>
      )}
      <div>
        <label htmlFor="email" className="label">
          E-mail
        </label>
        <input id="email" name="email" type="email" autoComplete="username" required className="input" />
      </div>
      <div>
        <label htmlFor="password" className="label">
          Mot de passe
        </label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="input" />
      </div>
      <FormMessage state={state} />
      <button className="btn-primary" disabled={pending}>
        {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
