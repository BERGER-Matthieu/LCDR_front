"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { asArray, commentsApi, postsApi, usersApi } from "@/lib/api";
import type { Comment, Post } from "@/lib/types";
import { useAuth } from "@/lib/auth-context";
import Topbar from "@/components/Topbar";
import { Button, EmptyState, ErrorBanner, LoadingState, TextAreaField } from "@/components/ui";

export default function PostPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const { token, user } = useAuth();
  const router = useRouter();

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[] | null>(null);
  const [authorNames, setAuthorNames] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  const [content, setContent] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");

  const load = () => {
    setError(null);
    postsApi
      .list({ id })
      .then((res) => setPost(Array.isArray(res) ? res[0] : res))
      .catch((err) => setError(err.message ?? "Publication introuvable."));

    commentsApi
      .list({ postId: id, limit: 25 })
      .then(async (res) => {
        const list = asArray(res);
        setComments(list);
        const ids = Array.from(new Set(list.map((c) => c.authorId).filter(Boolean))) as string[];
        const entries = await Promise.all(
          ids.map(async (uid) => {
            try {
              const u = await usersApi.get({ id: uid });
              const found = Array.isArray(u) ? u[0] : u;
              return [uid, found?.name ?? "inconnu"] as const;
            } catch {
              return [uid, "inconnu"] as const;
            }
          })
        );
        setAuthorNames(Object.fromEntries(entries));
      })
      .catch((err) => setError(err.message ?? "Impossible de charger les commentaires."));
  };

  useEffect(load, [id]);

  const onCreateComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setFormError(null);
    setSubmitting(true);
    try {
      await commentsApi.create(token, { postId: id, content });
      setContent("");
      load();
    } catch (err: any) {
      setFormError(err.message ?? "Envoi impossible.");
    } finally {
      setSubmitting(false);
    }
  };

  const onSaveEdit = async (commentId: string) => {
    if (!token) return;
    try {
      await commentsApi.update(token, commentId, { content: editContent });
      setEditingId(null);
      load();
    } catch (err: any) {
      setError(err.message ?? "Modification impossible.");
    }
  };

  const onDeleteComment = async (commentId: string) => {
    if (!token) return;
    if (!confirm("Supprimer ce commentaire ?")) return;
    try {
      await commentsApi.remove(token, commentId);
      load();
    } catch (err: any) {
      setError(err.message ?? "Suppression impossible.");
    }
  };

  const onDeletePost = async () => {
    if (!token || !post) return;
    if (!confirm("Supprimer cette publication ? Cette action est définitive.")) return;
    try {
      await postsApi.remove(token, id);
      router.push(post.bookId ? `/books/${post.bookId}` : "/");
    } catch (err: any) {
      setError(err.message ?? "Suppression impossible.");
    }
  };

  return (
    <>
      <Topbar />
      <main className="mx-auto max-w-2xl px-6 py-8">
        {error && <ErrorBanner message={error} />}

        {post === null && !error && <LoadingState />}

        {post && (
          <article className="rounded-xl2 border border-line bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <span className="font-mono text-xs uppercase tracking-widest text-ink/40">Publication</span>
              {user && (
                <Button variant="danger" onClick={onDeletePost}>
                  Supprimer
                </Button>
              )}
            </div>
            <p className="mt-4 whitespace-pre-wrap text-base leading-relaxed text-ink">{post.content}</p>
            {post.bookId && (
              <a href={`/books/${post.bookId}`} className="mt-4 inline-block text-sm text-ink/50 underline">
                ← Retour au livre
              </a>
            )}
          </article>
        )}

        <section className="mt-10">
          <h2 className="font-display text-lg uppercase tracking-tight">
            Commentaires{comments ? ` (${comments.length})` : ""}
          </h2>

          {user && (
            <form onSubmit={onCreateComment} className="mt-4 flex flex-col gap-3">
              {formError && <ErrorBanner message={formError} />}
              <TextAreaField
                label="Ajouter un commentaire"
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
              <Button type="submit" disabled={submitting} className="self-start">
                {submitting ? "Envoi…" : "Commenter"}
              </Button>
            </form>
          )}

          <div className="mt-6 flex flex-col gap-3">
            {comments === null && <LoadingState />}
            {comments !== null && comments.length === 0 && (
              <EmptyState title="Aucun commentaire" hint="Soyez le premier à réagir." />
            )}
            {comments?.map((c) => (
              <div key={c._id} className="rounded-xl border border-line bg-white p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-ink/80">
                    {authorNames[c.authorId ?? ""] ?? "…"}
                  </span>
                  {user && user.id === c.authorId && editingId !== c._id && (
                    <div className="flex gap-3 text-xs text-ink/50">
                      <button
                        onClick={() => {
                          setEditingId(c._id);
                          setEditContent(c.content ?? "");
                        }}
                        className="underline"
                      >
                        Modifier
                      </button>
                      <button onClick={() => onDeleteComment(c._id)} className="underline">
                        Supprimer
                      </button>
                    </div>
                  )}
                </div>

                {editingId === c._id ? (
                  <div className="mt-2 flex flex-col gap-2">
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="min-h-[80px] rounded-xl border border-line bg-canvas px-3 py-2 text-sm focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <Button onClick={() => onSaveEdit(c._id)}>Enregistrer</Button>
                      <Button variant="ghost" onClick={() => setEditingId(null)}>
                        Annuler
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-1 whitespace-pre-wrap text-sm text-ink/70">{c.content}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
