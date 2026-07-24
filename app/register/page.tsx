"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { Button, ErrorBanner, TextAreaField, TextField } from "@/components/ui";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register({ name, email, password, description: description || undefined });
      router.push("/");
    } catch (err: any) {
      setError(err.message ?? "Inscription impossible.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-2xl uppercase tracking-tight">Créer un compte</h1>
        <p className="mt-1 text-sm text-ink/50">Rejoignez LCDR pour créer des communautés et publier.</p>

        <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4">
          {error && <ErrorBanner message={error} />}
          <TextField label="Nom" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Votre nom" />
          <TextField
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="vous@exemple.com"
          />
          <TextField
            label="Mot de passe"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
          <TextAreaField
            label="Description (optionnel)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Dites-en un peu plus sur vous…"
          />
          <Button type="submit" disabled={loading} className="mt-2">
            {loading ? "Création…" : "Créer mon compte"}
          </Button>
        </form>

        <p className="mt-6 text-sm text-ink/60">
          Déjà inscrit ?{" "}
          <Link href="/login" className="font-medium text-ink underline">
            Se connecter
          </Link>
        </p>
      </div>
    </main>
  );
}
