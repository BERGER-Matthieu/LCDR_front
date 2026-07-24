"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { asArray, communitiesApi, usersApi } from "@/lib/api";
import type { Community } from "@/lib/types";
import Topbar, { type SortMode, type ViewMode } from "@/components/Topbar";
import MasonryGrid from "@/components/MasonryGrid";
import PosterCard from "@/components/PosterCard";
import { EmptyState, ErrorBanner, LoadingState } from "@/components/ui";

function parseQuery(raw: string) {
  const trimmed = raw.trim();
  if (trimmed.startsWith("*")) return { mode: "community" as const, value: trimmed.slice(1).trim() };
  if (trimmed.startsWith("@")) return { mode: "person" as const, value: trimmed.slice(1).trim() };
  return { mode: "text" as const, value: trimmed };
}

function HomeContent() {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") ?? "";

  const [communities, setCommunities] = useState<Community[] | null>(null);
  const [creatorNames, setCreatorNames] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<ViewMode>("grid");
  const [sort, setSort] = useState<SortMode>("recent");

  useEffect(() => {
    let cancelled = false;
    setError(null);

    communitiesApi
      .list({ limit: 25 })
      .then(async (res) => {
        if (cancelled) return;
        const list = asArray(res);
        setCommunities(list);

        const ids = Array.from(new Set(list.map((c) => c.creatorId).filter(Boolean))) as string[];
        const entries = await Promise.all(
          ids.map(async (id) => {
            try {
              const user = await usersApi.get({ id });
              const u = Array.isArray(user) ? user[0] : user;
              return [id, u?.name ?? "inconnu"] as const;
            } catch {
              return [id, "inconnu"] as const;
            }
          })
        );
        if (!cancelled) setCreatorNames(Object.fromEntries(entries));
      })
      .catch((err) => !cancelled && setError(err.message ?? "Impossible de charger les communautés."));

    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    if (!communities) return [];
    if (!q.trim()) return communities;

    const { mode, value } = parseQuery(q);
    const needle = value.toLowerCase();
    if (!needle) return communities;

    return communities.filter((c) => {
      if (mode === "community") return c.name.toLowerCase().includes(needle);
      if (mode === "person") return (creatorNames[c.creatorId ?? ""] ?? "").toLowerCase().includes(needle);
      return (
        c.name.toLowerCase().includes(needle) ||
        (c.description ?? "").toLowerCase().includes(needle) ||
        (creatorNames[c.creatorId ?? ""] ?? "").toLowerCase().includes(needle)
      );
    });
  }, [communities, q, creatorNames]);

  const sorted = useMemo(() => {
    const list = [...filtered];
    if (sort === "az") list.sort((a, b) => a.name.localeCompare(b.name));
    else list.reverse();
    return list;
  }, [filtered, sort]);

  return (
    <>
      <Topbar view={view} onViewChange={setView} sort={sort} onSortChange={setSort} />

      <main className="px-6 py-8">
        <div className="mb-6">
          <h1 className="font-display text-3xl uppercase tracking-tight">Communautés</h1>
          <p className="mt-1 text-sm text-ink/50">
            {q ? `Résultats pour « ${q} »` : "Toutes les communautés, triées par activité."}
          </p>
        </div>

        {error && <ErrorBanner message={error} />}
        {!error && communities === null && <LoadingState />}

        {!error && communities !== null && sorted.length === 0 && (
          <EmptyState
            title="Aucune communauté trouvée"
            hint="Essayez un autre mot-clé, ou créez la première communauté."
          />
        )}

        {!error && sorted.length > 0 && (
          <MasonryGrid view={view}>
            {sorted.map((c) => (
              <PosterCard
                key={c._id}
                id={c._id}
                eyebrow="Communauté"
                title={c.name}
                description={c.description}
                href={`/communities/${c._id}`}
                footer={creatorNames[c.creatorId ?? ""] ? `Par ${creatorNames[c.creatorId ?? ""]}` : undefined}
              />
            ))}
          </MasonryGrid>
        )}
      </main>
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <HomeContent />
    </Suspense>
  );
}
