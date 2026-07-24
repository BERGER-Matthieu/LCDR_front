"use client";

import { useEffect, useState } from "react";
import { usersApi } from "@/lib/api";
import type { User } from "@/lib/types";
import Topbar from "@/components/Topbar";
import { ErrorBanner, LoadingState } from "@/components/ui";

export default function UserPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    usersApi
      .get({ id })
      .then((res) => setUser(Array.isArray(res) ? res[0] : res))
      .catch((err) => setError(err.message ?? "Utilisateur introuvable."));
  }, [id]);

  return (
    <>
      <Topbar />
      <main className="mx-auto max-w-lg px-6 py-10">
        {error && <ErrorBanner message={error} />}
        {!error && !user && <LoadingState />}
        {user && (
          <div className="rounded-xl2 border border-line bg-white p-6">
            <span className="font-mono text-xs uppercase tracking-widest text-ink/40">Profil</span>
            <h1 className="mt-1 font-display text-2xl uppercase tracking-tight">{user.name}</h1>
            {user.description && <p className="mt-3 text-sm text-ink/70">{user.description}</p>}
          </div>
        )}
      </main>
    </>
  );
}
