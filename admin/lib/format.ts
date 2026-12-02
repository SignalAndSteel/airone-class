/** Money is integer cents everywhere; this is the only place it becomes dollars. */
export function money(cents: number | null | undefined): string {
  if (cents === null || cents === undefined) return "—";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

/** Dollars typed by a person → integer cents, or null if it isn't a valid amount. */
export function toCents(dollars: string): number | null {
  const clean = dollars.replace(/[$,\s]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  const [whole, frac = ""] = clean.split(".");
  return Number(whole) * 100 + Number(frac.padEnd(2, "0"));
}

/** Volumes arrive from the API already rounded to tenths; this only formats them. */
export function ml(value: number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  return `${value.toLocaleString("en-US", { maximumFractionDigits: 1 })} mL`;
}

export function signedMl(value: number): string {
  return `${value > 0 ? "+" : ""}${ml(value)}`;
}

export function date(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function dateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

/** "3 days ago", "5 hours ago" — for queues where waiting time matters. */
export function ago(iso: string | null | undefined): string {
  if (!iso) return "—";
  const hours = Math.floor((Date.now() - new Date(iso).getTime()) / 3_600_000);
  if (hours < 1) return "just now";
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export function addressLines(a: { line1?: string | null; line2?: string | null; city?: string | null; state?: string | null; postal_code?: string | null } | null) {
  if (!a) return [];
  return [a.line1, a.line2, [a.city, [a.state, a.postal_code].filter(Boolean).join(" ")].filter(Boolean).join(", ")].filter(Boolean) as string[];
}
