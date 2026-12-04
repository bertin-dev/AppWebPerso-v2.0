"use client";

import { useState } from "react";
import type { PublicComment } from "@/lib/types";
import { CommentForm } from "./forms/comment-form";

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso));
}

export function Comments({ postId, comments }: { postId: number; comments: PublicComment[] }) {
  const roots = comments.filter((c) => !c.parent_id);
  const replies = (id: number) => comments.filter((c) => c.parent_id === id);

  return (
    <section id="commentaires" aria-labelledby="comments-title" className="mt-8 scroll-mt-20 border-t border-navy pt-6">
      <h2 id="comments-title" className="text-2xl text-white [font-variant:small-caps]">
        Commentaires <span className="text-muted">({comments.length})</span>
      </h2>
      {roots.length === 0 && <p className="mt-4 text-muted">Soyez le premier à réagir.</p>}
      <ol className="mt-6 grid gap-6">
        {roots.map((c) => (
          <CommentItem key={c.id} comment={c} replies={replies(c.id)} postId={postId} />
        ))}
      </ol>
      <div className="card mt-10 p-6">
        <h3 className="mb-4 font-semibold">Laisser un commentaire</h3>
        <CommentForm postId={postId} />
      </div>
    </section>
  );
}

function CommentItem({ comment, replies, postId }: { comment: PublicComment; replies: PublicComment[]; postId: number }) {
  const [replying, setReplying] = useState(false);
  return (
    <li className="card p-5">
      <CommentBody comment={comment} />
      {replies.length > 0 && (
        <ol className="mt-4 grid gap-3 border-l-2 border-border pl-4">
          {replies.map((r) => (
            <li key={r.id}>
              <CommentBody comment={r} />
            </li>
          ))}
        </ol>
      )}
      <div className="mt-3">
        {replying ? (
          <CommentForm postId={postId} parentId={comment.id} onDone={() => setReplying(false)} />
        ) : (
          <button type="button" className="text-sm font-medium text-brand hover:underline" onClick={() => setReplying(true)}>
            Répondre
          </button>
        )}
      </div>
    </li>
  );
}

function CommentBody({ comment }: { comment: PublicComment }) {
  return (
    <div>
      <p className="text-sm">
        <span className="font-semibold">{comment.author_name}</span>
        {comment.is_admin_reply && <span className="chip ml-2">Auteur</span>}
        <span className="ml-2 text-muted">· {formatDate(comment.created_at)}</span>
      </p>
      <p className="mt-2 whitespace-pre-line">{comment.content}</p>
    </div>
  );
}
