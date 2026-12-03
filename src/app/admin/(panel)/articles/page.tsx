import Link from "next/link";
import { deleteCategory, saveCategory } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin";
import type { Post, PostCategory } from "@/lib/types";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { AdminTitle, Badge, dt } from "@/components/admin/ui";

export default async function AdminPostsPage() {
  const { db } = await requireAdmin();
  const [{ data: posts }, { data: categories }] = await Promise.all([
    db.from("posts").select("id, title, slug, published, published_at, post_categories(name)").order("published_at", { ascending: false, nullsFirst: true }),
    db.from("post_categories").select("id, name, slug").order("name"),
  ]);

  return (
    <>
      <AdminTitle title="Articles" action={{ href: "/admin/articles/nouveau", label: "Nouvel article" }} />
      <div className="grid gap-8 xl:grid-cols-[1fr_320px]">
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs text-muted uppercase">
              <tr>
                <th className="px-4 py-3">Titre</th>
                <th className="px-4 py-3">Catégorie</th>
                <th className="px-4 py-3">Publication</th>
                <th className="px-4 py-3">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {((posts ?? []) as unknown as Post[]).map((p) => (
                <tr key={p.id} className="hover:bg-surface-2">
                  <td className="px-4 py-3">
                    <Link href={`/admin/articles/${p.id}`} className="font-medium hover:text-brand">
                      {p.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted">{(p.post_categories as { name: string } | null)?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-muted">{dt(p.published_at)}</td>
                  <td className="px-4 py-3">
                    <Badge status={p.published ? "published" : "draft"} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!posts?.length && <p className="p-6 text-center text-muted">Aucun article.</p>}
        </div>

        <section className="card h-fit p-5">
          <h2 className="font-semibold">Catégories</h2>
          <ul className="mt-3 grid gap-2">
            {((categories ?? []) as PostCategory[]).map((c) => (
              <li key={c.id} className="flex items-center gap-2">
                <form action={saveCategory} className="flex flex-1 gap-2">
                  <input type="hidden" name="id" value={c.id} />
                  <input name="name" defaultValue={c.name} className="input py-1" aria-label="Nom de la catégorie" />
                  <button className="btn-secondary px-2 py-1">OK</button>
                </form>
                <form action={deleteCategory}>
                  <input type="hidden" name="id" value={c.id} />
                  <ConfirmButton className="btn-danger px-2 py-1" message="Supprimer cette catégorie ? Les articles resteront sans catégorie.">
                    ✕
                  </ConfirmButton>
                </form>
              </li>
            ))}
          </ul>
          <form action={saveCategory} className="mt-4 flex gap-2">
            <input name="name" placeholder="Nouvelle catégorie" className="input py-1" required />
            <button className="btn-primary px-3 py-1">Ajouter</button>
          </form>
        </section>
      </div>
    </>
  );
}
