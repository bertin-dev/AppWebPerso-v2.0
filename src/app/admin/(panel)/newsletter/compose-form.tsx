"use client";

import { useActionState, useState } from "react";
import { sendNewsletter } from "@/app/admin/actions";
import { initialFormState } from "@/lib/form-state";
import { FormMessage } from "@/components/form-bits";

export function ComposeForm({ subscribers }: { subscribers: number }) {
  const [state, action, pending] = useActionState(sendNewsletter, initialFormState);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  return (
    <form
      action={action}
      onSubmit={(e) => {
        const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
        if (submitter?.value !== "on" && !confirm(`Envoyer « ${subject} » à ${subscribers} abonné(s) ? Cette action est définitive.`)) {
          e.preventDefault();
        }
      }}
      className="card grid gap-4 p-5"
    >
      <h2 className="font-semibold">Écrire une newsletter</h2>
      <div>
        <label htmlFor="nl-subject" className="label">
          Sujet
        </label>
        <input id="nl-subject" name="subject" required maxLength={150} value={subject} onChange={(e) => setSubject(e.target.value)} className="input" />
      </div>
      <div>
        <label htmlFor="nl-body" className="label">
          Contenu
        </label>
        <textarea
          id="nl-body"
          name="body"
          required
          rows={12}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="input font-mono text-sm"
          placeholder={"Bonjour,\n\n## Nouvel article\n\nJ'ai publié **un guide** sur… [Lire l'article](/blog/mon-article)\n\n- point 1\n- point 2"}
        />
        <span className="mt-1 block text-xs text-muted">
          Markdown simple : <code>## titre</code>, <code>**gras**</code>, <code>*italique*</code>, <code>[lien](/blog/…)</code>, listes{" "}
          <code>- </code>. Un lien de désinscription est ajouté automatiquement.
        </span>
      </div>
      <FormMessage state={state} />
      <div className="flex flex-wrap gap-3">
        <button name="test" value="on" className="btn-secondary" disabled={pending}>
          {pending ? "Envoi…" : "M'envoyer un test"}
        </button>
        <button name="test" value="off" className="btn-primary" disabled={pending || subscribers === 0}>
          {pending ? "Envoi…" : `Envoyer à ${subscribers} abonné(s)`}
        </button>
      </div>
    </form>
  );
}
