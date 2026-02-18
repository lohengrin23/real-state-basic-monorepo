import React from "react";
import { useAuth } from "../state/auth";

export function Layout({ title, children }: { title: string; children: React.ReactNode }) {
  const { user, signOut } = useAuth();
  return (
    <div className="min-h-screen">
      <header className="border-b bg-white">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
          <div>
            <div className="text-lg font-semibold">Real Estate Management</div>
            <div className="text-sm text-slate-500">{title}</div>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <div className="text-sm text-slate-600">
                {user.name} <span className="text-slate-400">({user.email})</span>
              </div>
            ) : null}
            <button onClick={signOut} className="rounded-lg bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-800">
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
