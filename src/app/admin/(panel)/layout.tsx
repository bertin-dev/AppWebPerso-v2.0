import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { signOut } from "../actions";

export const metadata: Metadata = { title: { default: "Administration", template: "%s — Admin" }, robots: { index: false } };

// Pages lisant la session : rendues à la demande, pas de navigation instantanée
export const instant = false;

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-border bg-surface">
        <div className="flex h-14 items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/admin" className="font-semibold">
            Admin · <span className="text-brand">Bertin Mounok</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/" className="btn-secondary" target="_blank">
              Voir le site ↗
            </Link>
            <form action={signOut}>
              <button className="btn-secondary">Déconnexion</button>
            </form>
          </div>
        </div>
      </header>
      <div className="flex flex-1 flex-col lg:flex-row">
        <aside className="border-b border-border bg-surface p-3 lg:w-60 lg:shrink-0 lg:border-r lg:border-b-0">
          <AdminNav />
        </aside>
        <div className="min-w-0 flex-1 p-4 sm:p-8">
          <Suspense fallback={<p className="text-muted">Chargement…</p>}>{children}</Suspense>
        </div>
      </div>
    </div>
  );
}
