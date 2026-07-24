"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { IconChevronDown, IconGrid, IconList, IconSearch } from "./icons";

export type SortMode = "recent" | "az";
export type ViewMode = "grid" | "list";

type TopbarProps = {
  view?: ViewMode;
  onViewChange?: (v: ViewMode) => void;
  sort?: SortMode;
  onSortChange?: (s: SortMode) => void;
};

export default function Topbar(props: TopbarProps) {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-10 h-[68px] border-b border-line bg-canvas/95 px-6 py-4" />
      }
    >
      <TopbarInner {...props} />
    </Suspense>
  );
}

function TopbarInner({ view, onViewChange, sort, onSortChange }: TopbarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [sortOpen, setSortOpen] = useState(false);

  const submitSearch = () => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    router.push(`/${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <header className="sticky top-0 z-10 flex flex-wrap items-center gap-3 border-b border-line bg-canvas/95 px-6 py-4 backdrop-blur">
      <div className="flex min-w-[260px] flex-1 items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5">
        <IconSearch className="h-4 w-4 shrink-0 text-ink/50" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submitSearch()}
          placeholder="Rechercher par *communauté, @personne ou mots-clés…"
          className="w-full bg-transparent text-sm text-ink placeholder:text-ink/40 focus:outline-none"
        />
      </div>

      {sort && onSortChange && (
        <div className="relative">
          <button
            onClick={() => setSortOpen((o) => !o)}
            className="flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-sm text-ink"
          >
            {sort === "recent" ? "Plus récents" : "A → Z"}
            <IconChevronDown className="h-4 w-4" />
          </button>
          {sortOpen && (
            <div className="absolute right-0 top-full z-20 mt-2 w-40 overflow-hidden rounded-2xl border border-line bg-white shadow-lg">
              {(["recent", "az"] as SortMode[]).map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    onSortChange(s);
                    setSortOpen(false);
                  }}
                  className={`block w-full px-4 py-2.5 text-left text-sm hover:bg-canvas ${
                    sort === s ? "font-semibold" : ""
                  }`}
                >
                  {s === "recent" ? "Plus récents" : "A → Z"}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {view && onViewChange && (
        <div className="flex items-center gap-2">
          <span className="hidden text-sm text-ink/60 sm:inline">Affichage</span>
          <div className="flex items-center gap-1 rounded-full border border-line bg-white p-1">
            <button
              aria-label="Vue grille"
              aria-pressed={view === "grid"}
              onClick={() => onViewChange("grid")}
              className={`flex h-8 w-8 items-center justify-center rounded-full ${
                view === "grid" ? "bg-ink text-white" : "text-ink/50"
              }`}
            >
              <IconGrid className="h-4 w-4" />
            </button>
            <button
              aria-label="Vue liste"
              aria-pressed={view === "list"}
              onClick={() => onViewChange("list")}
              className={`flex h-8 w-8 items-center justify-center rounded-full ${
                view === "list" ? "bg-ink text-white" : "text-ink/50"
              }`}
            >
              <IconList className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
