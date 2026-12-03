import Link from "next/link";

export function AdminTitle({ title, children, action }: { title: string; children?: React.ReactNode; action?: { href: string; label: string } }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {children && <p className="mt-1 text-sm text-muted">{children}</p>}
      </div>
      {action && (
        <Link href={action.href} className="btn-primary">
          {action.label}
        </Link>
      )}
    </div>
  );
}

export function Saved({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <p role="status" className="mb-6 rounded-lg bg-success/10 px-3 py-2 text-sm text-success">
      Modifications enregistrées.
    </p>
  );
}

const BADGE: Record<string, string> = {
  new: "bg-accent/15 text-accent",
  pending: "bg-accent/15 text-accent",
  read: "bg-surface-2 text-muted",
  approved: "bg-success/15 text-success",
  answered: "bg-success/15 text-success",
  rejected: "bg-danger/10 text-danger",
  spam: "bg-danger/10 text-danger",
  archived: "bg-surface-2 text-muted",
  published: "bg-success/15 text-success",
  draft: "bg-surface-2 text-muted",
};

const LABEL: Record<string, string> = {
  new: "Nouveau",
  pending: "En attente",
  read: "Lu",
  approved: "Publié",
  answered: "Répondu",
  rejected: "Refusé",
  spam: "Spam",
  archived: "Archivé",
  published: "Publié",
  draft: "Brouillon",
};

export function Badge({ status }: { status: string }) {
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${BADGE[status] ?? ""}`}>{LABEL[status] ?? status}</span>;
}

export function dt(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Douala" }).format(new Date(iso));
}

export function Field({ label, children, hint, className }: { label: string; children: React.ReactNode; hint?: string; className?: string }) {
  return (
    <label className={`block ${className ?? ""}`}>
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}
