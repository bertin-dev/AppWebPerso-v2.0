"use client";

import Link from "next/link";

/**
 * Erreur dans une page ou une action de l'administration.
 * En production, Next masque le message d'origine : le détail est dans les logs Vercel (préfixe [admin:…]).
 */
export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  const digest = typeof error === "object" && error && "digest" in error ? String(error.digest) : null;
  const message = process.env.NODE_ENV === "development" && error instanceof Error ? error.message : null;
  return (
    <div className="card max-w-xl p-6">
      <h1 className="text-xl font-bold">L&apos;opération a échoué</h1>
      <p className="mt-2 text-sm text-muted">
        Rien n&apos;a été perdu côté base de données si l&apos;erreur est survenue avant l&apos;enregistrement. Réessayez ; si le
        problème persiste, consultez les logs Vercel (Logs → filtrer sur « admin »).
      </p>
      {message && <pre className="mt-4 overflow-x-auto rounded bg-black/40 p-3 text-xs text-danger">{message}</pre>}
      {digest && <p className="mt-3 font-mono text-xs text-muted">Référence : {digest}</p>}
      <div className="mt-6 flex gap-3">
        <button onClick={() => retry()} className="btn-primary">
          Réessayer
        </button>
        <Link href="/admin" className="btn-secondary">
          Tableau de bord
        </Link>
      </div>
    </div>
  );
}
