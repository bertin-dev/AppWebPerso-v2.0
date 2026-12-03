import { deleteSubscriber } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { AdminTitle, dt } from "@/components/admin/ui";

export default async function AdminNewsletterPage() {
  const { db } = await requireAdmin();
  const { data } = await db.from("newsletter_subscribers").select("*").order("created_at", { ascending: false });
  const subs = (data ?? []) as { id: number; email: string; created_at: string }[];

  return (
    <>
      <AdminTitle title={`Newsletter (${subs.length})`}>Adresses inscrites via le formulaire du pied de page.</AdminTitle>
      {subs.length > 0 && (
        <a href="/admin/newsletter/export" download className="btn-secondary mb-6">
          Exporter en CSV
        </a>
      )}
      {subs.length === 0 ? (
        <p className="card p-6 text-center text-muted">Aucun abonné.</p>
      ) : (
        <ul className="card divide-y divide-border">
          {subs.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
              <span>
                <a href={`mailto:${s.email}`} className="font-medium hover:text-brand">{s.email}</a>
                <span className="ml-3 text-xs text-muted">{dt(s.created_at)}</span>
              </span>
              <form action={deleteSubscriber}>
                <input type="hidden" name="id" value={s.id} />
                <ConfirmButton message={`Désinscrire ${s.email} ?`}>Désinscrire</ConfirmButton>
              </form>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
