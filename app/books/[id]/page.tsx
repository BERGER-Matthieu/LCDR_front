"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { asArray, booksApi, postsApi } from "@/lib/api";
import type { Book, Post } from "@/lib/types";
import { useAuth } from "@/lib/auth-context";
import Topbar from "@/components/Topbar";
import MasonryGrid from "@/components/MasonryGrid";
import PosterCard from "@/components/PosterCard";
import { Button, EmptyState, ErrorBanner, LoadingState, TextAreaField } from "@/components/ui";

function splitContent(content?: string) {
  const text = (content ?? "").trim();
  if (!text) return { title: "Sans titre", body: undefined };
  const firstLine = text.split("\n")[0];
  const title = firstLine.length > 48 ? `${firstLine.slice(0, 48)}…` : firstLine;
  const body = text.length > title.length ? text.slice(title.length).trim() || undefined : undefined;
  return { title, body };
}

export default function BookPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const { token, user } = useAuth();
  const router = useRouter();

  const [book, setBook] = useState<Book | null>(null);
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [content, setContent] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setError(null);
    booksApi
      .list({ id })
      .then((res) => setBook(Array.isArray(res) ? res[0] : res))
      .catch((err) => setError(err.message ?? "Livre introuvable."));
    postsApi
      .list({ bookId: id, limit: 25 })
      .then((res) => setPosts(asArray(res)))
      .catch((err) => setError(err.message ?? "Impossible de charger les publications."));
  };

  useEffect(load, [id]);

  const isAuthor = user && book && user.id === book.authorId;

  const onCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setFormError(null);
    setSubmitting(true);
    try {
      await postsApi.create(token, { bookId: id, content });
      setContent("");
      setShowForm(false);
      load();
    } catch (err: any) {
      setFormError(err.message ?? "Publication impossible.");
    } finally {
      setSubmitting(false);
    }
  };

  const onDeleteBook = async () => {
    if (!token || !book) return;
    if (!confirm("Supprimer ce livre ? Cette action est définitive.")) return;
    try {
      await booksApi.remove(token, id);
      router.push(book.communityId ? `/communities/${book.communityId}` : "/");
    } catch (err: any) {
      setError(err.message ?? "Suppression impossible.");
    }
  };

  return (
    <>
      <Topbar />
      <main className="px-6 py-8">
        {error && <ErrorBanner message={error} />}

        {book && (
          <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-ink/40">Livre</span>
              <h1 className="mt-1 font-display text-3xl uppercase tracking-tight">{book.name}</h1>
              {book.description && <p className="mt-2 max-w-xl text-sm text-ink/60">{book.description}</p>}
              {book.communityId && (
                <a href={`/communities/${book.communityId}`} className="mt-2 inline-block text-sm text-ink/50 underline">
                  ← Retour à la communauté
                </a>
              )}
            </div>
            <div className="flex gap-2">
              {user && (
                <Button variant="ghost" onClick={() => setShowForm((s) => !s)}>
                  {showForm ? "Annuler" : "+ Nouvelle publication"}
                </Button>
              )}
              {isAuthor && (
                <Button variant="danger" onClick={onDeleteBook}>
                  Supprimer
                </Button>
              )}
            </div>
          </div>
        )}

        {showForm && (
          <form
            onSubmit={onCreatePost}
            className="mb-8 flex max-w-md flex-col gap-4 rounded-xl2 border border-line bg-white p-5"
          >
            {formError && <ErrorBanner message={formError} />}
            <TextAreaField
              label="Contenu"
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Écrivez votre publication…"
            />
            <Button type="submit" disabled={submitting}>
              {submitting ? "Publication…" : "Publier"}
            </Button>
          </form>
        )}

        {posts === null && <LoadingState />}
        {posts !== null && posts.length === 0 && (
          <EmptyState title="Aucune publication" hint="Soyez le premier à publier dans ce livre." />
        )}
        {posts !== null && posts.length > 0 && (
          <MasonryGrid>
            {posts.map((p) => {
              const { title, body } = splitContent(p.content);
              return (
                <PosterCard key={p._id} id={p._id} eyebrow="Publication" title={title} description={body} href={`/posts/${p._id}`} />
              );
            })}
          </MasonryGrid>
        )}
      </main>
    </>
  );
}
