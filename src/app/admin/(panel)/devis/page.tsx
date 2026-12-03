import { requireAdmin } from "@/lib/admin";
import { isPlatform, PLATFORMS } from "@/lib/site";
import { InboxActions, InboxFilter, inboxStatuses } from "@/components/admin/inbox-actions";
import { AdminTitle, Badge, dt } from "@/components/admin/ui";

type Item = { quote_modules: { title: string; indicative_price: number | null } | null };

const fcfa = (n: number) => `${new Intl.NumberFormat("fr-FR").format(n)} FCFA`;

export default async function AdminQuotesPage({ searchParams }: PageProps<"/admin/devis">) {
  const { db } = await requireAdmin();
  const sp = await searchParams;
  const view = typeof sp.vue === "string" ? sp.vue : "actifs";
  const { data } = await db
    .from("quote_requests")
    .select("*, quote_request_items(quote_modules(title, indicative_price))")
    .in("status", inboxStatuses(view))
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <>
      <AdminTitle title="Demandes de devis">
        Les prix indicatifs du catalogue ne sont visibles qu&apos;ici, pour vous aider à chiffrer.
      </AdminTitle>
      <InboxFilter base="/admin/devis" current={view} />
      {!data?.length && <p className="card p-6 text-center text-muted">Aucune demande.</p>}
      <ul className="grid gap-4">
        {(data ?? []).map((q) => {
          const items = ((q.quote_request_items ?? []) as Item[]).map((i) => i.quote_modules).filter(Boolean) as NonNullable<Item["quote_modules"]>[];
          const total = items.reduce((s, m) => s + (m.indicative_price ?? 0), 0);
          const p = String(q.platform);
          const platform = isPlatform(p) ? PLATFORMS[p].label : p;
          return (
            <li key={q.id} id={`d${q.id}`} className={`card scroll-mt-20 p-5 ${q.status === "new" ? "border-accent" : ""}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">
                    {platform} — {q.name}
                    {q.company && <span className="font-normal text-muted"> ({q.company})</span>}
                  </p>
                  <p className="text-sm text-muted">
                    <a href={`mailto:${q.email}`} className="hover:text-brand">{q.email}</a>
                    {q.phone && <> · <a href={`tel:${q.phone}`} className="hover:text-brand">{q.phone}</a></>}
                  </p>
                </div>
                <p className="flex items-center gap-2 text-xs text-muted">
                  {dt(q.created_at)} <Badge status={q.status} />
                </p>
              </div>
              {(q.budget || q.deadline) && (
                <p className="mt-2 text-sm">
                  {q.budget && <span className="mr-4"><span className="text-muted">Budget :</span> {q.budget}</span>}
                  {q.deadline && <span><span className="text-muted">Délai :</span> {q.deadline}</span>}
                </p>
              )}
              <p className="mt-3 whitespace-pre-line">{q.message}</p>
              {items.length > 0 && (
                <details className="mt-3">
                  <summary className="cursor-pointer text-sm font-medium">
                    {items.length} fonctionnalité(s) cochée(s) — estimation catalogue : {fcfa(total)}
                  </summary>
                  <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
                    {items.map((m) => (
                      <li key={m.title} className="flex justify-between gap-3 border-b border-border py-1">
                        <span>{m.title}</span>
                        <span className="shrink-0 text-muted">{m.indicative_price ? fcfa(m.indicative_price) : "—"}</span>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
              <InboxActions box="devis" id={q.id} status={q.status} replyTo={q.email} subject={`Votre demande de devis (${platform})`} />
            </li>
          );
        })}
      </ul>
    </>
  );
}
