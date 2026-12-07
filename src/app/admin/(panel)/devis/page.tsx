import { requireAdmin } from "@/lib/admin";
import { isPlatform, PLATFORMS } from "@/lib/site";
import { InboxActions, InboxFilter, inboxStatuses } from "@/components/admin/inbox-actions";
import { AdminTitle, Badge, dt, Field } from "@/components/admin/ui";
import { saveQuoteTracking } from "@/app/admin/actions";
import { SubmitButton } from "@/components/admin/confirm-button";

type Item = { quote_modules: { title: string; indicative_price: number | null } | null };

const fcfa = (n: number) => `${new Intl.NumberFormat("fr-FR").format(n)} FCFA`;

const STAGES = {
  to_quote: { label: "À chiffrer", cls: "bg-surface-2 text-muted" },
  sent: { label: "Devis envoyé", cls: "bg-brand/20 text-brand-strong" },
  negotiation: { label: "En négociation", cls: "bg-accent/20 text-accent" },
  won: { label: "Gagné", cls: "bg-success/20 text-success" },
  lost: { label: "Perdu", cls: "bg-danger/20 text-danger" },
} as const;
type Stage = keyof typeof STAGES;
const OPEN: Stage[] = ["to_quote", "sent", "negotiation"];

type Tracking = { stage?: Stage; amount?: number | null; follow_up_on?: string | null; notes?: string | null };

/** Date du jour à Douala (AAAA-MM-JJ). */
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Douala" }).format(new Date());
const day = (d: string) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(d));

export default async function AdminQuotesPage({ searchParams }: PageProps<"/admin/devis">) {
  const { db } = await requireAdmin();
  const sp = await searchParams;
  const view = typeof sp.vue === "string" ? sp.vue : "actifs";
  const [{ data }, pipeline] = await Promise.all([
    db
      .from("quote_requests")
      .select("*, quote_request_items(quote_modules(title, indicative_price))")
      .in("status", inboxStatuses(view))
      .order("created_at", { ascending: false })
      .limit(200),
    db.from("quote_requests").select("id, name, stage, amount, follow_up_on").neq("status", "spam"),
  ]);
  const tracked = !pipeline.error;
  const rows = (pipeline.data ?? []) as { id: number; name: string; stage: Stage; amount: number | null; follow_up_on: string | null }[];
  const now = today();
  const due = rows.filter((r) => OPEN.includes(r.stage) && r.follow_up_on && r.follow_up_on <= now);
  const sum = (st: Stage[]) => rows.filter((r) => st.includes(r.stage)).reduce((n, r) => n + (r.amount ?? 0), 0);
  const won = rows.filter((r) => r.stage === "won").length;
  const lost = rows.filter((r) => r.stage === "lost").length;

  return (
    <>
      <AdminTitle title="Demandes de devis">
        Les prix indicatifs du catalogue ne sont visibles qu&apos;ici, pour vous aider à chiffrer.
      </AdminTitle>
      {tracked ? (
        <>
          <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="card p-4">
              <p className="text-xs text-muted">En cours (à chiffrer, envoyés, en négociation)</p>
              <p className="mt-1 text-2xl font-bold">{rows.filter((r) => OPEN.includes(r.stage)).length}</p>
            </div>
            <div className="card p-4">
              <p className="text-xs text-muted">Montant des devis en cours</p>
              <p className="mt-1 text-2xl font-bold">{fcfa(sum(["sent", "negotiation"]))}</p>
            </div>
            <div className="card p-4">
              <p className="text-xs text-muted">Chiffre signé (gagnés)</p>
              <p className="mt-1 text-2xl font-bold text-success">{fcfa(sum(["won"]))}</p>
            </div>
            <div className="card p-4">
              <p className="text-xs text-muted">Taux de transformation</p>
              <p className="mt-1 text-2xl font-bold">{won + lost ? `${Math.round((won / (won + lost)) * 100)} %` : "—"}</p>
              <p className="text-xs text-muted">
                {won} gagné(s) · {lost} perdu(s)
              </p>
            </div>
          </div>
          {due.length > 0 && (
            <div className="card mb-6 border-accent p-4">
              <p className="font-semibold text-accent">Relances à faire ({due.length})</p>
              <ul className="mt-2 flex flex-wrap gap-2 text-sm">
                {due.map((d) => (
                  <li key={d.id}>
                    <a href={`#d${d.id}`} className="rounded-full border border-accent/40 px-3 py-1 hover:bg-accent/10">
                      {d.name} · {day(d.follow_up_on!)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      ) : (
        <p className="card mb-6 border-accent/50 p-4 text-sm">
          Suivi commercial (étape, montant, relance) : exécutez la migration <code>supabase/migrations/20261206000000_quote_pipeline.sql</code>.
        </p>
      )}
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
                  {tracked && (
                    <span className={`rounded-full px-2 py-0.5 font-medium ${STAGES[(q as Tracking).stage ?? "to_quote"].cls}`}>
                      {STAGES[(q as Tracking).stage ?? "to_quote"].label}
                    </span>
                  )}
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
              {tracked && <TrackingForm id={q.id} t={q as Tracking} />}
              <InboxActions box="devis" id={q.id} status={q.status} replyTo={q.email} subject={`Votre demande de devis (${platform})`} />
            </li>
          );
        })}
      </ul>
    </>
  );
}

function TrackingForm({ id, t }: { id: number; t: Tracking }) {
  return (
    <details className="mt-4 rounded-lg border border-border p-4" open={Boolean(t.notes || t.amount || t.follow_up_on)}>
      <summary className="cursor-pointer text-sm font-medium">
        Suivi commercial
        {t.amount ? <span className="ml-2 text-muted">· {fcfa(t.amount)}</span> : null}
        {t.follow_up_on ? <span className="ml-2 text-muted">· relance le {day(t.follow_up_on)}</span> : null}
      </summary>
      <form action={saveQuoteTracking} className="mt-4 grid gap-3 md:grid-cols-3">
        <input type="hidden" name="id" value={id} />
        <Field label="Étape">
          <select name="stage" defaultValue={t.stage ?? "to_quote"} className="input">
            {Object.entries(STAGES).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Montant proposé (FCFA)">
          <input name="amount" type="number" min={0} step={1000} defaultValue={t.amount ?? ""} className="input" />
        </Field>
        <Field label="Date de relance" hint="Ignorée si gagné ou perdu.">
          <input name="follow_up_on" type="date" defaultValue={t.follow_up_on ?? ""} className="input" />
        </Field>
        <Field label="Notes privées" className="md:col-span-3">
          <textarea name="notes" rows={2} defaultValue={t.notes ?? ""} className="input" />
        </Field>
        <div className="md:col-span-3">
          <SubmitButton className="btn-secondary">Enregistrer le suivi</SubmitButton>
        </div>
      </form>
    </details>
  );
}
