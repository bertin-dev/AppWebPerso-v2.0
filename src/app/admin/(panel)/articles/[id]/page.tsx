import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deletePost, removePostCover, setPostCover } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin";
import { mediaUrl } from "@/lib/supabase/env";
import type { Post, PostCategory } from "@/lib/types";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { ImageUploader } from "@/components/admin/image-uploader";
import { PostForm } from "@/components/admin/post-form";
import { AdminTitle, Saved } from "@/components/admin/ui";

export default async function EditPostPage({ params, searchParams }: PageProps<"/admin/articles/[id]">) {
  const { db } = await requireAdmin();
  const id = Number((await params).id);
  const { ok, nl } = await searchParams;
  const [{ data }, { data: categories }] = await Promise.all([
    db.from("posts").select("*").eq("id", id).maybeSingle(),
    db.from("post_categories").select("id, name, slug").order("name"),
  ]);
  if (!data) notFound();
  const post = data as Post;
  const cover = mediaUrl(post.cover_path);

  return (
    <>
      <AdminTitle title={post.title}>
        {post.published ? (
          <Link href={`/blog/${post.slug}`} target="_blank" className="text-brand hover:underline">
            /blog/{post.slug} ↗
          </Link>
        ) : (
          "Brouillon — non visible sur le site"
        )}
      </AdminTitle>
      <Saved show={ok === "1"} />
      {typeof nl === "string" && (
        <p role="status" className="mb-6 rounded-lg bg-brand/10 px-3 py-2 text-sm text-brand-strong">
          {nl === "non"
            ? "Pas d'envoi aux abonnés : article non publié, programmé plus tard, déjà envoyé, ou e-mail non configuré (Resend, NEWSLETTER_SECRET)."
            : nl === "0"
              ? "Aucun abonné à prévenir."
              : `Article envoyé à ${nl} abonné(s) de la newsletter.`}
        </p>
      )}

      <section className="card mb-6 flex flex-wrap items-center gap-5 p-5">
        <div className="relative aspect-[16/9] w-56 overflow-hidden rounded-lg bg-surface-2">
          {cover ? (
            <Image src={cover} alt="" fill sizes="224px" className="object-cover" />
          ) : (
            <span className="grid h-full place-items-center text-xs text-muted">Pas de couverture</span>
          )}
        </div>
        <div className="grid gap-2">
          <h2 className="font-semibold">Image de couverture</h2>
          <ImageUploader folder="blog" label={cover ? "Remplacer" : "Choisir une image"} onUploaded={setPostCover.bind(null, post.id)} />
          {cover && (
            <form action={removePostCover}>
              <input type="hidden" name="id" value={post.id} />
              <ConfirmButton className="btn-danger w-fit" message="Retirer l'image de couverture ?">
                Retirer
              </ConfirmButton>
            </form>
          )}
        </div>
      </section>

      <PostForm post={post} categories={(categories ?? []) as PostCategory[]} />

      <form action={deletePost} className="mt-10 border-t border-border pt-6">
        <input type="hidden" name="id" value={post.id} />
        <ConfirmButton message="Supprimer définitivement cet article et ses commentaires ?">Supprimer l&apos;article</ConfirmButton>
      </form>
    </>
  );
}
