export function isValidEmail(email: unknown): boolean {
  if (typeof email !== "string") return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim().toLowerCase());
}

export function requireFields<T extends Record<string, unknown>>(obj: T, fields: Array<keyof T>): string[] {
  const missing: string[] = [];
  for (const f of fields) {
    const v = obj[f];
    if (v === undefined || v === null || String(v).trim() === "") missing.push(String(f));
  }
  return missing;
}
