import React from "react";

type Props = React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; children: React.ReactNode };

export function Select({ label, children, ...props }: Props) {
  return (
    <label className="block">
      <div className="mb-1 text-sm font-medium text-slate-700">{label}</div>
      <select
        {...props}
        className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-300 bg-white"
      >
        {children}
      </select>
    </label>
  );
}
