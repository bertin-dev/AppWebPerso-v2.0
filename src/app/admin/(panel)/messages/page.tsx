import { requireAdmin } from "@/lib/admin";
import { InboxActions, InboxFilter, inboxStatuses } from "@/components/admin/inbox-actions";
import { AdminTitle, Badge, dt } from "@/components/admin/ui";

export default async function AdminMessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  const { db } = await requireAdmin();
  const view = typeof (await searchParams).vue === "string" ? ((await searchParams).vue as string) : "actifs";
  const { data } = await db
    .from("contact_messages")
    .select("*")
    .in("status", inboxStatuses(view))
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <>
      <AdminTitle title="Messages">Messages reçus via le formulaire de contact.</AdminTitle>
      <InboxFilter base="/admin/messages" current={view} />
      {!data?.length && <p className="card p-6 text-center text-muted">Aucun message.</p>}
      <ul className="grid gap-4">
        {(data ?? []).map((m) => (
          <li key={m.id} id={`m${m.id}`} className={`card scroll-mt-20 p-5 ${m.status === "new" ? "border-accent" : ""}`}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold">{m.subject ?? "Sans sujet"}</p>
                <p className="text-sm text-muted">
                  {m.name} · <a href={`mailto:${m.email}`} className="hover:text-brand">{m.email}</a>
                </p>
              </div>
              <p className="flex items-center gap-2 text-xs text-muted">
                {dt(m.created_at)} <Badge status={m.status} />
              </p>
            </div>
            <p className="mt-3 whitespace-pre-line">{m.message}</p>
            <InboxActions box="messages" id={m.id} status={m.status} replyTo={m.email} subject={m.subject ?? "Votre message"} />
          </li>
        ))}
      </ul>
    </>
  );
}
