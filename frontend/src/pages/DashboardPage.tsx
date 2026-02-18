import React, { useMemo, useState } from "react";
import { Layout } from "../components/Layout";
import { UsersPanel } from "./panels/UsersPanel";
import { HousesPanel } from "./panels/HousesPanel";

export function DashboardPage() {
  const [tab, setTab] = useState<"houses" | "users">("houses");

  const tabs = useMemo(
    () => [
      { key: "houses" as const, label: "Ventas de Inmuebles" },
      { key: "users" as const, label: "Usuarios" }
    ],
    []
  );

  return (
    <Layout title="Dashboard">
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-2">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={[
                "rounded-lg px-3 py-2 text-sm border",
                tab === t.key ? "bg-slate-900 text-white border-slate-900" : "bg-white hover:bg-slate-50"
              ].join(" ")}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "users" ? <UsersPanel /> : <HousesPanel />}
    </Layout>
  );
}
