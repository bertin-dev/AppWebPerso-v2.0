import Link from "next/link";
import { deleteComment, replyComment, setCommentStatus } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin";
import { ConfirmButton, SubmitButton } from "@/components/admin/confirm-button";
import { AdminTitle, Badge, dt } from "@/components/admin/ui";

const FILTERS = [
  ["pending", "En attente"],
  ["approved", "Publiés"],
  ["rejected", "Refusés"],
  ["spam", "Spam"],
] as const;

type Row = {
  id: number;
  author_name: string;
  author_email: string | null;
  content: string;
  status: string;
  is_admin_reply: boolean;
  parent_id: number | null;
  created_at: string;
  posts: { title: string; slug: string } | null;
};

export default async function AdminCommentsPage({ searchParams }: PageProps<"/admin/commentaires">) {
  const { db } = await requireAdmin();
  const sp = await searchParams;
  const status = FILTERS.some(([k]) => k === sp.statut) ? (sp.statut as string) : "pending";
  const { data } = await db
    .from("comments")
    .select("id, author_name, author_email, content, status, is_admin_reply, parent_id, created_at, posts(title, slug)")
    .eq("status", status)
    .order("created_at", { ascending: false })
    .limit(200);
  const comments = (data ?? []) as unknown as Row[];

  return (
    <>
      <AdminTitle title="Commentaires">Les commentaires des visiteurs n&apos;apparaissent sur le site qu&apos;après validation.</AdminTitle>
      <nav className="mb-6 flex flex-wrap gap-2" aria-label="Filtrer">
        {FILTERS.map(([k, label]) => (
          <Link
            key={k}
            href={`/admin/commentaires?statut=${k}`}
            aria-current={status === k ? "page" : undefined}
            className="btn-secondary aria-[current=page]:border-brand aria-[current=page]:text-brand"
          >
            {label}
          </Link>
        ))}
      </nav>
      {comments.length === 0 && <p className="card p-6 text-center text-muted">Rien ici.</p>}
      <ul className="grid gap-4">
        {comments.map((c) => (
          <li key={c.id} className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <p>
                <span className="font-semibold">{c.author_name}</span>
                {c.author_email && <span className="text-muted"> · {c.author_email}</span>}
                {c.parent_id && <span className="text-muted"> · réponse</span>}
              </p>
              <p className="flex items-center gap-2 text-xs text-muted">
                {dt(c.created_at)} <Badge status={c.status} />
              </p>
            </div>
            {c.posts && (
              <p className="mt-1 text-xs text-muted">
                sur{" "}
                <Link href={`/blog/${c.posts.slug}`} target="_blank" className="text-brand hover:underline">
                  {c.posts.title}
                </Link>
              </p>
            )}
            <p className="mt-3 whitespace-pre-line">{c.content}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {(["approved", "rejected", "spam"] as const)
                .filter((s) => s !== c.status)
                .map((s) => (
                  <form key={s} action={setCommentStatus}>
                    <input type="hidden" name="id" value={c.id} />
                    <input type="hidden" name="status" value={s} />
                    <button className={s === "approved" ? "btn-primary" : "btn-secondary"}>
                      {{ approved: "Publier", rejected: "Refuser", spam: "Spam" }[s]}
                    </button>
                  </form>
                ))}
              <form action={deleteComment}>
                <input type="hidden" name="id" value={c.id} />
                <ConfirmButton>Supprimer</ConfirmButton>
              </form>
            </div>
            {!c.is_admin_reply && (
              <details className="mt-4">
                <summary className="cursor-pointer text-sm font-medium text-brand">Répondre publiquement</summary>
                <form action={replyComment} className="mt-3 grid gap-2">
                  <input type="hidden" name="parent_id" value={c.id} />
                  <textarea name="content" rows={3} required className="input" placeholder="Votre réponse (publiée immédiatement, valide aussi le commentaire)" />
                  <SubmitButton className="btn-primary w-fit">Publier la réponse</SubmitButton>
                </form>
              </details>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
