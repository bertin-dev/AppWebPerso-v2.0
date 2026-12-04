import { deleteSubscriber } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { AdminTitle, dt } from "@/components/admin/ui";
import { newsletterSecretConfigured } from "@/lib/newsletter";
import { ComposeForm } from "./compose-form";

type Campaign = { id: number; subject: string; recipients: number; failed: number; sent_at: string };

export default async function AdminNewsletterPage() {
  const { db } = await requireAdmin();
  const [{ data }, campaigns] = await Promise.all([
    db.from("newsletter_subscribers").select("*").order("created_at", { ascending: false }),
    db.from("newsletter_campaigns").select("id, subject, recipients, failed, sent_at").order("sent_at", { ascending: false }).limit(20),
  ]);
  const subs = (data ?? []) as { id: number; email: string; created_at: string }[];
  const history = (campaigns.data ?? []) as Campaign[];
  const mailReady = Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM) && newsletterSecretConfigured();

  return (
    <>
      <AdminTitle title={`Newsletter (${subs.length})`}>Composez et envoyez une newsletter aux adresses inscrites via le pied de page.</AdminTitle>

      {!mailReady && (
        <p className="card mb-6 border-accent/50 p-4 text-sm">
          L&apos;envoi nécessite les variables <code>RESEND_API_KEY</code>, <code>MAIL_FROM</code> (domaine vérifié sur Resend) et{" "}
          <code>NEWSLETTER_SECRET</code>.
        </p>
      )}
      {campaigns.error && (
        <p className="card mb-6 border-accent/50 p-4 text-sm">
          Historique indisponible : exécutez la migration <code>supabase/migrations/20261205000000_features.sql</code>.
        </p>
      )}

      <div className="grid gap-8 xl:grid-cols-[1.4fr_1fr]">
        <ComposeForm subscribers={subs.length} />

        <section>
          <h2 className="mb-3 font-semibold">Derniers envois</h2>
          {history.length === 0 ? (
            <p className="card p-5 text-sm text-muted">Aucune newsletter envoyée pour l&apos;instant.</p>
          ) : (
            <ul className="card divide-y divide-border text-sm">
              {history.map((c) => (
                <li key={c.id} className="px-4 py-3">
                  <p className="font-medium">{c.subject}</p>
                  <p className="text-xs text-muted">
                    {dt(c.sent_at)} · {c.recipients} destinataire(s)
                    {c.failed > 0 && <span className="text-danger"> · {c.failed} échec(s)</span>}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <h2 className="mt-12 mb-3 flex items-center justify-between gap-3 font-semibold">
        Abonnés
        {subs.length > 0 && (
          <a href="/admin/newsletter/export" download className="btn-secondary text-sm">
            Exporter en CSV
          </a>
        )}
      </h2>
      {subs.length === 0 ? (
        <p className="card p-6 text-center text-muted">Aucun abonné.</p>
      ) : (
        <ul className="card divide-y divide-border">
          {subs.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
              <span>
                <a href={`mailto:${s.email}`} className="font-medium hover:text-brand">
                  {s.email}
                </a>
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
