export function formatMoney(value: unknown) {
  const n = Number(value);
  if (!Number.isFinite(n)) return String(value);
  return new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(n);
}
