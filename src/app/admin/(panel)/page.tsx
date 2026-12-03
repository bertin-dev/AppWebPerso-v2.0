import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { AdminTitle, Badge, dt } from "@/components/admin/ui";

export default async function DashboardPage() {
  const { db, email } = await requireAdmin();
  const count = (table: string, filter?: [string, string]) => {
    let q = db.from(table).select("id", { count: "exact", head: true });
    if (filter) q = q.eq(filter[0], filter[1]);
    return q.then((r) => r.count ?? 0);
  };
  const [projects, posts, pendingComments, newMessages, newQuotes, subscribers, lastMessages, lastQuotes] = await Promise.all([
    count("projects"),
    count("posts"),
    count("comments", ["status", "pending"]),
    count("contact_messages", ["status", "new"]),
    count("quote_requests", ["status", "new"]),
    count("newsletter_subscribers"),
    db.from("contact_messages").select("id, name, subject, status, created_at").order("created_at", { ascending: false }).limit(5),
    db.from("quote_requests").select("id, name, platform, status, created_at").order("created_at", { ascending: false }).limit(5),
  ]);

  const tiles = [
    { label: "Commentaires à modérer", value: pendingComments, href: "/admin/commentaires", alert: pendingComments > 0 },
    { label: "Nouveaux messages", value: newMessages, href: "/admin/messages", alert: newMessages > 0 },
    { label: "Nouvelles demandes de devis", value: newQuotes, href: "/admin/devis", alert: newQuotes > 0 },
    { label: "Projets", value: projects, href: "/admin/projets" },
    { label: "Articles", value: posts, href: "/admin/articles" },
    { label: "Abonnés newsletter", value: subscribers, href: "/admin/newsletter" },
  ];

  return (
    <>
      <AdminTitle title="Tableau de bord">Connecté en tant que {email}</AdminTitle>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className={`card p-5 transition hover:border-brand ${t.alert ? "border-accent" : ""}`}>
            <p className="text-sm text-muted">{t.label}</p>
            <p className={`mt-1 text-3xl font-bold ${t.alert ? "text-accent" : ""}`}>{t.value}</p>
          </Link>
        ))}
      </div>
      <div className="mt-10 grid gap-6 xl:grid-cols-2">
        <section className="card p-5">
          <h2 className="font-semibold">Derniers messages</h2>
          <ul className="mt-3 divide-y divide-border">
            {(lastMessages.data ?? []).map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <Link href={`/admin/messages#m${m.id}`} className="truncate hover:text-brand">
                  <span className="font-medium">{m.name}</span> — {m.subject ?? "Sans sujet"}
                </Link>
                <span className="flex shrink-0 items-center gap-2 text-xs text-muted">
                  {dt(m.created_at)} <Badge status={m.status} />
                </span>
              </li>
            ))}
            {!lastMessages.data?.length && <li className="py-2 text-sm text-muted">Aucun message.</li>}
          </ul>
        </section>
        <section className="card p-5">
          <h2 className="font-semibold">Dernières demandes de devis</h2>
          <ul className="mt-3 divide-y divide-border">
            {(lastQuotes.data ?? []).map((q) => (
              <li key={q.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <Link href={`/admin/devis#d${q.id}`} className="truncate hover:text-brand">
                  <span className="font-medium">{q.name}</span> — {q.platform}
                </Link>
                <span className="flex shrink-0 items-center gap-2 text-xs text-muted">
                  {dt(q.created_at)} <Badge status={q.status} />
                </span>
              </li>
            ))}
            {!lastQuotes.data?.length && <li className="py-2 text-sm text-muted">Aucune demande.</li>}
          </ul>
        </section>
      </div>
    </>
  );
}
