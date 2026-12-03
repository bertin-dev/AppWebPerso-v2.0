import { requireAdmin } from "@/lib/admin";
import type { PostCategory } from "@/lib/types";
import { PostForm } from "@/components/admin/post-form";
import { AdminTitle } from "@/components/admin/ui";

export default async function NewPostPage() {
  const { db } = await requireAdmin();
  const { data } = await db.from("post_categories").select("id, name, slug").order("name");
  return (
    <>
      <AdminTitle title="Nouvel article">L&apos;image de couverture s&apos;ajoute après la création.</AdminTitle>
      <PostForm categories={(data ?? []) as PostCategory[]} />
    </>
  );
}
