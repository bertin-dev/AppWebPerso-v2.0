import { savePost } from "@/app/admin/actions";
import type { Post, PostCategory } from "@/lib/types";
import { SubmitButton } from "./confirm-button";
import { MarkdownEditor } from "./markdown-editor";
import { Field } from "./ui";

/** Date ISO → valeur de champ datetime-local à l'heure de Douala (UTC+1, sans heure d'été). */
const toLocalInput = (iso: string | null | undefined) => (iso ? new Date(new Date(iso).getTime() + 3600_000).toISOString().slice(0, 16) : "");

export function PostForm({ post, categories }: { post?: Post; categories: PostCategory[] }) {
  return (
    <form action={savePost} className="grid gap-6">
      {post && <input type="hidden" name="id" value={post.id} />}
      {post && <input type="hidden" name="cover_path" value={post.cover_path ?? ""} />}
      <div className="card grid gap-4 p-5 md:grid-cols-2">
        <Field label="Titre *" className="md:col-span-2">
          <input name="title" required defaultValue={post?.title} className="input" />
        </Field>
        <Field label="Slug (URL)" hint="Laisser vide pour le générer depuis le titre.">
          <input name="slug" defaultValue={post?.slug} className="input" />
        </Field>
        <Field label="Catégorie">
          <select name="category_id" defaultValue={post?.category_id ?? ""} className="input">
            <option value="">— Aucune —</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Résumé" hint="Affiché dans les listes et les moteurs de recherche (≈ 160 caractères)." className="md:col-span-2">
          <textarea name="excerpt" rows={2} defaultValue={post?.excerpt ?? ""} className="input" />
        </Field>
        <Field label="Mots-clés" hint="Séparés par des virgules.">
          <input name="keywords" defaultValue={post?.keywords.join(", ")} className="input" />
        </Field>
        <Field label="Date de publication" hint="Heure de Douala. Vide = maintenant, à la publication.">
          <input name="published_at" type="datetime-local" defaultValue={toLocalInput(post?.published_at)} className="input" />
        </Field>
      </div>
      <div>
        <span className="label">Contenu</span>
        <MarkdownEditor name="content" defaultValue={post?.content} />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="published" defaultChecked={post?.published ?? false} className="size-4" />
          Publié
        </label>
        {post?.newsletter_sent_at ? (
          <span className="text-xs text-muted">Déjà envoyé aux abonnés de la newsletter.</span>
        ) : (
          <label className="flex items-center gap-2 text-sm" title="Envoyé une seule fois, si l'article est publié et que sa date de publication est passée.">
            <input type="checkbox" name="notify" className="size-4" />
            Envoyer aux abonnés de la newsletter
          </label>
        )}
        <SubmitButton>{post ? "Enregistrer" : "Créer l'article"}</SubmitButton>
      </div>
    </form>
  );
}
