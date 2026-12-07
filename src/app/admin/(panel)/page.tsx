import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { AdminTitle, Badge, dt } from "@/components/admin/ui";
import { byMonth, MonthlyBars, RankedMeters } from "@/components/admin/stats";

export default async function DashboardPage() {
  const { db, email } = await requireAdmin();
  const count = (table: string, filter?: [string, string]) => {
    let q = db.from(table).select("id", { count: "exact", head: true });
    if (filter) q = q.eq(filter[0], filter[1]);
    return q.then((r) => r.count ?? 0);
  };
  const now = new Date();
  const since = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 12, 1)).toISOString();
  const [projects, posts, pendingComments, newMessages, newQuotes, subscribers, lastMessages, lastQuotes, msgDates, quoteDates, topPosts, followUps] = await Promise.all([
    count("projects"),
    count("posts"),
    count("comments", ["status", "pending"]),
    count("contact_messages", ["status", "new"]),
    count("quote_requests", ["status", "new"]),
    count("newsletter_subscribers"),
    db.from("contact_messages").select("id, name, subject, status, created_at").order("created_at", { ascending: false }).limit(5),
    db.from("quote_requests").select("id, name, platform, status, created_at").order("created_at", { ascending: false }).limit(5),
    db.from("contact_messages").select("created_at").gte("created_at", since).neq("status", "spam"),
    db.from("quote_requests").select("created_at").gte("created_at", since).neq("status", "spam"),
    db.from("posts").select("title, slug, views").gt("views", 0).order("views", { ascending: false }).limit(8),
    db
      .from("quote_requests")
      .select("id", { count: "exact", head: true })
      .in("stage", ["to_quote", "sent", "negotiation"])
      .lte("follow_up_on", new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Douala" }).format(now)),
  ]);
  const dueFollowUps = followUps.error ? 0 : (followUps.count ?? 0);
  const dates = (r: { data: { created_at: string }[] | null }) => (r.data ?? []).map((x) => x.created_at);

  const tiles = [
    { label: "Commentaires à modérer", value: pendingComments, href: "/admin/commentaires", alert: pendingComments > 0 },
    { label: "Nouveaux messages", value: newMessages, href: "/admin/messages", alert: newMessages > 0 },
    { label: "Nouvelles demandes de devis", value: newQuotes, href: "/admin/devis", alert: newQuotes > 0 },
    { label: "Relances de devis à faire", value: dueFollowUps, href: "/admin/devis", alert: dueFollowUps > 0 },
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
        <MonthlyBars title="Demandes de devis par mois" unit="devis" data={byMonth(dates(quoteDates), now)} />
        <MonthlyBars title="Messages par mois" unit="message(s)" data={byMonth(dates(msgDates), now)} />
      </div>
      <section className="card mt-6 p-5">
        <h2 className="font-semibold">Articles les plus lus</h2>
        {topPosts.error ? (
          <p className="mt-3 text-sm text-muted">
            Compteur indisponible : exécutez la migration <code>20261205000000_features.sql</code>.
          </p>
        ) : topPosts.data?.length ? (
          <RankedMeters items={topPosts.data.map((p) => ({ label: p.title, href: `/blog/${p.slug}`, value: p.views }))} />
        ) : (
          <p className="mt-3 text-sm text-muted">Pas encore de lectures enregistrées.</p>
        )}
      </section>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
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
