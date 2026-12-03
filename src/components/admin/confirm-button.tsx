"use client";

import { useFormStatus } from "react-dom";

/** Bouton de soumission qui demande confirmation (suppressions). */
export function ConfirmButton({
  children,
  message = "Confirmer la suppression ? Cette action est définitive.",
  className = "btn-danger",
}: {
  children: React.ReactNode;
  message?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={className}
      disabled={pending}
      onClick={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
    >
      {pending ? "…" : children}
    </button>
  );
}

export function SubmitButton({ children, className = "btn-primary" }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending}>
      {pending ? "Enregistrement…" : children}
    </button>
  );
}
