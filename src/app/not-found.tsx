import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid flex-1 place-items-center px-4 py-24 text-center">
      <div>
        <p className="font-mono text-6xl font-bold text-brand">404</p>
        <h1 className="mt-4 text-2xl font-bold">Page introuvable</h1>
        <p className="mt-2 text-muted">La page demandée n&apos;existe pas ou a été déplacée.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className="btn-primary">
            Accueil
          </Link>
          <Link href="/portfolio" className="btn-secondary">
            Portfolio
          </Link>
        </div>
      </div>
    </main>
  );
}
