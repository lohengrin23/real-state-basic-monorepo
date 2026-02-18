import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../services/api";
import type { AuthUser, LoginResponse } from "../types";

type AuthCtx = {
  token: string | null;
  user: AuthUser | null;
  loading: boolean;
  signIn: (data: LoginResponse) => void;
  signOut: () => void;
};

const AuthContext = createContext<AuthCtx | null>(null);
const LS_KEY = "rem_auth";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as { token?: string; user?: AuthUser };
        setToken(parsed.token ?? null);
        setUser(parsed.user ?? null);
      } catch {
        // ignore
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    api.setToken(token);
  }, [token]);

  function signIn(data: LoginResponse) {
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem(LS_KEY, JSON.stringify({ token: data.token, user: data.user }));
  }

  function signOut() {
    setToken(null);
    setUser(null);
    localStorage.removeItem(LS_KEY);
  }

  const value = useMemo(() => ({ token, user, loading, signIn, signOut }), [token, user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
