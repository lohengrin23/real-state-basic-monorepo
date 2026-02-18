import React from "react";

type Props = React.InputHTMLAttributes<HTMLInputElement> & { label: string };

export function Field({ label, ...props }: Props) {
  return (
    <label className="block">
      <div className="mb-1 text-sm font-medium text-slate-700">{label}</div>
      <input
        {...props}
        className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-300"
      />
    </label>
  );
}
