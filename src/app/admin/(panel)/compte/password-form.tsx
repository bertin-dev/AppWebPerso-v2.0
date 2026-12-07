"use client";

import { useActionState } from "react";
import { changePassword } from "@/app/admin/actions";
import { initialFormState } from "@/lib/form-state";
import { FormMessage } from "@/components/form-bits";

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initialFormState);
  return (
    <form action={action} className="card grid max-w-md gap-4 p-5">
      <h2 className="font-semibold">Changer le mot de passe</h2>
      <div>
        <label htmlFor="current" className="label">
          Mot de passe actuel
        </label>
        <input id="current" name="current" type="password" autoComplete="current-password" required className="input" />
      </div>
      <div>
        <label htmlFor="password" className="label">
          Nouveau mot de passe
        </label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={12} required className="input" />
        <span className="mt-1 block text-xs text-muted">12 caractères minimum. Une phrase de passe est idéale.</span>
      </div>
      <div>
        <label htmlFor="confirm" className="label">
          Confirmation
        </label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={12} required className="input" />
      </div>
      <FormMessage state={state} />
      <button className="btn-primary w-fit" disabled={pending}>
        {pending ? "Enregistrement…" : "Changer le mot de passe"}
      </button>
    </form>
  );
}
