"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usersApi } from "./api";
import { extractUserId } from "./jwt";
import type { User } from "./types";

const STORAGE_KEY = "lcdr_token";

interface AuthContextValue {
  token: string | null;
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { name?: string; email: string; password: string; description?: string }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async (jwt: string) => {
    const id = extractUserId(jwt);
    if (!id) {
      setUser(null);
      return;
    }
    try {
      const result = await usersApi.get({ id });
      setUser(Array.isArray(result) ? result[0] ?? null : result);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const stored = typeof window !== "undefined" ? window.localStorage.getItem(STORAGE_KEY) : null;
    if (stored) {
      setToken(stored);
      loadUser(stored).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [loadUser]);

  const persistToken = (jwt: string) => {
    window.localStorage.setItem(STORAGE_KEY, jwt);
    setToken(jwt);
    return loadUser(jwt);
  };

  const login = async (email: string, password: string) => {
    const jwt = await usersApi.login(email, password);
    await persistToken(jwt);
  };

  const register = async (data: { name?: string; email: string; password: string; description?: string }) => {
    const jwt = await usersApi.register(data);
    await persistToken(jwt);
  };

  const logout = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    if (token) await loadUser(token);
  };

  const value = useMemo(
    () => ({ token, user, loading, login, register, logout, refreshUser }),
    [token, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
