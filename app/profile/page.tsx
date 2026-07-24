"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { usersApi } from "@/lib/api";
import Topbar from "@/components/Topbar";
import { Button, ErrorBanner, TextAreaField, TextField } from "@/components/ui";

export default function ProfilePage() {
  const { token, user, loading, logout, refreshUser } = useAuth();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [description, setDescription] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name ?? "");
      setEmail(user.email ?? "");
      setDescription(user.description ?? "");
    }
  }, [user]);

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setError(null);
    setSuccess(false);
    setSaving(true);
    try {
      await usersApi.updateMe(token, {
        name: name || undefined,
        email: email || undefined,
        description: description || undefined,
        password: password || undefined,
      });
      setPassword("");
      setSuccess(true);
      await refreshUser();
    } catch (err: any) {
      setError(err.message ?? "Mise à jour impossible.");
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    if (!token) return;
    if (!confirm("Supprimer définitivement votre compte ?")) return;
    try {
      await usersApi.deleteMe(token);
      logout();
      router.push("/");
    } catch (err: any) {
      setError(err.message ?? "Suppression impossible.");
    }
  };

  if (!loading && !user) {
    return (
      <>
        <Topbar />
        <main className="px-6 py-16 text-center">
          <p className="text-sm text-ink/60">
            Vous devez être connecté pour voir votre profil.{" "}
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
        <h1 className="font-display text-2xl uppercase tracking-tight">Mon profil</h1>
        <p className="mt-1 text-sm text-ink/50">Modifiez vos informations ou supprimez votre compte.</p>

        <form onSubmit={onSave} className="mt-8 flex flex-col gap-4">
          {error && <ErrorBanner message={error} />}
          {success && (
            <div className="rounded-xl border border-green-600/20 bg-green-600/10 px-4 py-3 text-sm text-green-800">
              Profil mis à jour.
            </div>
          )}
          <TextField label="Nom" value={name} onChange={(e) => setName(e.target.value)} />
          <TextField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <TextAreaField label="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
          <TextField
            label="Nouveau mot de passe (optionnel)"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Laisser vide pour ne pas changer"
          />
          <Button type="submit" disabled={saving} className="mt-2">
            {saving ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </form>

        <div className="mt-10 border-t border-line pt-6">
          <p className="text-sm text-ink/60">Supprimer définitivement votre compte et vos données.</p>
          <Button variant="danger" onClick={onDelete} className="mt-3">
            Supprimer mon compte
          </Button>
        </div>
      </main>
    </>
  );
}
