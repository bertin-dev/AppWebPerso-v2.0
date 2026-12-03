import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { PLATFORMS } from "@/lib/site";
import type { Project } from "@/lib/types";
import { AdminTitle, Badge } from "@/components/admin/ui";

export default async function AdminProjectsPage() {
  const { db } = await requireAdmin();
  const { data } = await db
    .from("projects")
    .select("id, slug, title, platform, kind, company, started_on, published")
    .order("started_on", { ascending: false, nullsFirst: false });
  const projects = (data ?? []) as Project[];

  return (
    <>
      <AdminTitle title="Projets" action={{ href: "/admin/projets/nouveau", label: "Nouveau projet" }}>
        {projects.length} projet(s) dans le portfolio.
      </AdminTitle>
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-xs text-muted uppercase">
            <tr>
              <th className="px-4 py-3">Titre</th>
              <th className="px-4 py-3">Plateforme</th>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Début</th>
              <th className="px-4 py-3">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {projects.map((p) => (
              <tr key={p.id} className="hover:bg-surface-2">
                <td className="px-4 py-3">
                  <Link href={`/admin/projets/${p.id}`} className="font-medium hover:text-brand">
                    {p.title}
                  </Link>
                </td>
                <td className="px-4 py-3">{PLATFORMS[p.platform]?.short}</td>
                <td className="px-4 py-3 text-muted">{p.company ?? "—"}</td>
                <td className="px-4 py-3 text-muted">{p.started_on?.slice(0, 7) ?? "—"}</td>
                <td className="px-4 py-3">
                  <Badge status={p.published ? "published" : "draft"} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {projects.length === 0 && <p className="p-6 text-center text-muted">Aucun projet.</p>}
      </div>
    </>
  );
}
