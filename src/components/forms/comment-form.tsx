"use client";

import { useActionState } from "react";
import { postComment } from "@/app/actions";
import { initialFormState } from "@/lib/form-state";
import { BotTrap, Field, FormMessage } from "../form-bits";

export function CommentForm({ postId, parentId, onDone }: { postId: number; parentId?: number; onDone?: () => void }) {
  const [state, action, pending] = useActionState(postComment, initialFormState);
  const e = state.errors ?? {};
  const id = (n: string) => `${n}-${parentId ?? "root"}`;
  if (state.ok)
    return (
      <div className="grid gap-2">
        <FormMessage state={state} />
        {onDone && (
          <button type="button" className="btn-secondary w-fit" onClick={onDone}>
            Fermer
          </button>
        )}
      </div>
    );
  return (
    <form action={action} className="relative grid gap-3" noValidate>
      <BotTrap />
      <input type="hidden" name="post_id" value={postId} />
      {parentId && <input type="hidden" name="parent_id" value={parentId} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Nom" name={id("author_name")} error={e.author_name} required>
          <input id={id("author_name")} name="author_name" className="input" autoComplete="name" required />
        </Field>
        <Field label="E-mail (non publié)" name={id("author_email")} error={e.author_email}>
          <input id={id("author_email")} name="author_email" type="email" className="input" autoComplete="email" />
        </Field>
      </div>
      <Field label={parentId ? "Votre réponse" : "Votre commentaire"} name={id("content")} error={e.content} required>
        <textarea id={id("content")} name="content" rows={4} className="input" required />
      </Field>
      <FormMessage state={state} />
      <div className="flex gap-2">
        <button className="btn-primary" disabled={pending}>
          {pending ? "Envoi…" : parentId ? "Répondre" : "Publier"}
        </button>
        {onDone && (
          <button type="button" className="btn-secondary" onClick={onDone}>
            Annuler
          </button>
        )}
      </div>
      <p className="text-xs text-muted">Les commentaires sont publiés après validation.</p>
    </form>
  );
}
