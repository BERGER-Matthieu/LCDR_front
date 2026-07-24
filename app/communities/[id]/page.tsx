"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { asArray, booksApi, communitiesApi } from "@/lib/api";
import type { Book, Community } from "@/lib/types";
import { useAuth } from "@/lib/auth-context";
import Topbar from "@/components/Topbar";
import MasonryGrid from "@/components/MasonryGrid";
import PosterCard from "@/components/PosterCard";
import { Button, EmptyState, ErrorBanner, LoadingState, TextAreaField, TextField } from "@/components/ui";

export default function CommunityPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const { token, user } = useAuth();
  const router = useRouter();

  const [community, setCommunity] = useState<Community | null>(null);
  const [books, setBooks] = useState<Book[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setError(null);
    communitiesApi
      .list({ id })
      .then((res) => setCommunity(Array.isArray(res) ? res[0] : res))
      .catch((err) => setError(err.message ?? "Communauté introuvable."));
    booksApi
      .list({ communityId: id, limit: 25 })
      .then((res) => setBooks(asArray(res)))
      .catch((err) => setError(err.message ?? "Impossible de charger les livres."));
  };

  useEffect(load, [id]);

  const isOwner = user && community && user.id === community.creatorId;

  const onCreateBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setFormError(null);
    setSubmitting(true);
    try {
      await booksApi.create(token, { name, description: description || undefined, communityId: id });
      setName("");
      setDescription("");
      setShowForm(false);
      load();
    } catch (err: any) {
      setFormError(err.message ?? "Création impossible.");
    } finally {
      setSubmitting(false);
    }
  };

  const onDeleteCommunity = async () => {
    if (!token) return;
    if (!confirm("Supprimer cette communauté ? Cette action est définitive.")) return;
    try {
      await communitiesApi.remove(token, id);
      router.push("/");
    } catch (err: any) {
      setError(err.message ?? "Suppression impossible.");
    }
  };

  return (
    <>
      <Topbar />
      <main className="px-6 py-8">
        {error && <ErrorBanner message={error} />}

        {community && (
          <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-ink/40">Communauté</span>
              <h1 className="mt-1 font-display text-3xl uppercase tracking-tight">{community.name}</h1>
              {community.description && <p className="mt-2 max-w-xl text-sm text-ink/60">{community.description}</p>}
            </div>
            <div className="flex gap-2">
              {user && (
                <Button variant="ghost" onClick={() => setShowForm((s) => !s)}>
                  {showForm ? "Annuler" : "+ Nouveau livre"}
                </Button>
              )}
              {isOwner && (
                <Button variant="danger" onClick={onDeleteCommunity}>
                  Supprimer
                </Button>
              )}
            </div>
          </div>
        )}

        {showForm && (
          <form
            onSubmit={onCreateBook}
            className="mb-8 flex max-w-md flex-col gap-4 rounded-xl2 border border-line bg-white p-5"
          >
            {formError && <ErrorBanner message={formError} />}
            <TextField label="Nom du livre" required value={name} onChange={(e) => setName(e.target.value)} />
            <TextAreaField
              label="Description (optionnel)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <Button type="submit" disabled={submitting}>
              {submitting ? "Création…" : "Créer le livre"}
            </Button>
          </form>
        )}

        {books === null && <LoadingState />}
        {books !== null && books.length === 0 && (
          <EmptyState title="Aucun livre pour l'instant" hint="Créez le premier livre de cette communauté." />
        )}
        {books !== null && books.length > 0 && (
          <MasonryGrid>
            {books.map((b) => (
              <PosterCard
                key={b._id}
                id={b._id}
                eyebrow="Livre"
                title={b.name}
                description={b.description}
                href={`/books/${b._id}`}
              />
            ))}
          </MasonryGrid>
        )}
      </main>
    </>
  );
}
