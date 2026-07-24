"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { IconHome, IconLogout, IconPlus, IconSettings, IconUser } from "./icons";

function RailLink({
  href,
  label,
  active,
  children,
}: {
  href: string;
  label: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
        active ? "bg-white text-ink" : "text-white/70 hover:bg-white/10 hover:text-white"
      }`}
    >
      {children}
    </Link>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <aside className="fixed left-0 top-0 z-20 hidden h-screen w-24 flex-col items-center gap-6 bg-ink py-6 md:flex">
      <Link
        href="/"
        className="flex h-11 w-11 items-center justify-center rounded-2xl bg-poster-rust font-display text-sm text-white"
        aria-label="LCDR — accueil"
      >
        LC
      </Link>

      <nav className="flex flex-1 flex-col items-center gap-2">
        <RailLink href="/" label="Communautés" active={pathname === "/"}>
          <IconHome className="h-5 w-5" />
        </RailLink>
        <RailLink href="/communities/new" label="Nouvelle communauté" active={pathname === "/communities/new"}>
          <IconPlus className="h-5 w-5" />
        </RailLink>
        <RailLink href="/profile" label="Mon profil" active={pathname === "/profile"}>
          <IconUser className="h-5 w-5" />
        </RailLink>
        <RailLink href="/profile" label="Paramètres" active={false}>
          <IconSettings className="h-5 w-5" />
        </RailLink>
      </nav>

      <div className="flex flex-col items-center gap-3">
        {user ? (
          <>
            <button
              onClick={logout}
              aria-label="Se déconnecter"
              title="Se déconnecter"
              className="flex h-11 w-11 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
            >
              <IconLogout className="h-5 w-5" />
            </button>
            <Link
              href="/profile"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-poster-sand font-display text-xs uppercase text-poster-ink"
              title={user.name}
            >
              {user.name?.slice(0, 2) || "?"}
            </Link>
          </>
        ) : (
          <Link
            href="/login"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 text-xs text-white/80 hover:bg-white/10"
          >
            <IconUser className="h-5 w-5" />
          </Link>
        )}
      </div>
    </aside>
  );
}
