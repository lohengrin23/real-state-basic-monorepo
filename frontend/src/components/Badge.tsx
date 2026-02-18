import React from "react";
import type { HouseStatus } from "../types";

export function Badge({ status }: { status: HouseStatus }) {
  const isSold = status === "vendido";
  return (
    <span
      className={[
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium border",
        isSold ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-slate-200 bg-slate-50 text-slate-700"
      ].join(" ")}
    >
      {isSold ? "Vendido" : "Disponible"}
    </span>
  );
}
