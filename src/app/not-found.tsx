import Link from "next/link";

export default function NotFound() {
  return (
    <main className="bg-grid grid flex-1 place-items-center px-4 py-24">
      <div className="w-full max-w-xl text-center">
        <p className="text-gradient animate-in font-mono text-8xl font-bold sm:text-9xl">404</p>
        <div className="card animate-in mt-10 overflow-hidden text-left font-mono text-sm" style={{ "--i": 1 } as React.CSSProperties}>
          <div className="flex items-center gap-2 border-b border-navy/80 bg-black/30 px-4 py-2.5">
            <span className="size-2.5 rounded-full bg-[#ff5f57]" />
            <span className="size-2.5 rounded-full bg-[#febc2e]" />
            <span className="size-2.5 rounded-full bg-[#28c840]" />
            <span className="ml-2 text-xs text-muted">terminal</span>
          </div>
          <pre className="overflow-x-auto p-5 leading-relaxed">
            <span className="text-brand">$</span> cd page-demandee{"\n"}
            <span className="text-danger">bash: cd: page-demandee: Aucun fichier ou dossier de ce type</span>
            {"\n"}
            <span className="text-brand">$</span> <span className="text-muted">{"# "}la page a peut-être été déplacée</span>
            {"\n"}
            <span className="text-brand">$</span> <span className="caret" aria-hidden />
          </pre>
        </div>
        <h1 className="title-caps animate-in mt-10 text-3xl" style={{ "--i": 2 } as React.CSSProperties}>
          Page introuvable
        </h1>
        <div className="animate-in mt-8 flex flex-wrap justify-center gap-3" style={{ "--i": 3 } as React.CSSProperties}>
          <Link href="/" className="btn-primary">
            Retour à l&apos;accueil
          </Link>
          <Link href="/portfolio" className="btn-secondary">
            Voir le portfolio
          </Link>
        </div>
      </div>
    </main>
  );
}
