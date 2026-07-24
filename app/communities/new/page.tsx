"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { communitiesApi } from "@/lib/api";
import Topbar from "@/components/Topbar";
import { Button, ErrorBanner, TextAreaField, TextField } from "@/components/ui";

export default function NewCommunityPage() {
  const { token, user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setError(null);
    setLoading(true);
    try {
      const community = await communitiesApi.create(token, { name, description: description || undefined });
      router.push(`/communities/${community._id}`);
    } catch (err: any) {
      setError(err.message ?? "Création impossible.");
    } finally {
      setLoading(false);
    }
  };

  if (!authLoading && !user) {
    return (
      <>
        <Topbar />
        <main className="px-6 py-16 text-center">
          <p className="text-sm text-ink/60">
            Vous devez être connecté pour créer une communauté.{" "}
            <a href="/login" className="font-medium text-ink underline">
              Se connecter
            </a>
          </p>
        </main>
      </>
    );
  }

  return (
    <>
      <Topbar />
      <main className="mx-auto max-w-lg px-6 py-10">
        <h1 className="font-display text-2xl uppercase tracking-tight">Nouvelle communauté</h1>
        <p className="mt-1 text-sm text-ink/50">Une communauté rassemble des livres et leurs publications.</p>

        <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4">
          {error && <ErrorBanner message={error} />}
          <TextField label="Nom" required value={name} onChange={(e) => setName(e.target.value)} />
          <TextAreaField
            label="Description (optionnel)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Button type="submit" disabled={loading} className="mt-2">
            {loading ? "Création…" : "Créer la communauté"}
          </Button>
        </form>
      </main>
    </>
  );
}
