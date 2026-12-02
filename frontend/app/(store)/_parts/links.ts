import { ALL_SCENTS, scentId, scentName, type DraftScent } from "./catalog";

export const FRAGRANCES = "/fragrances";

/** `/fragrances/boutique-no-01`. */
export const scentSlug = (s: DraftScent) => scentId(s);
export const scentHref = (s: DraftScent) => `${FRAGRANCES}/${scentSlug(s)}`;
export const scentBySlug = (slug: string) => ALL_SCENTS.find((s) => scentSlug(s) === slug);

/** The scent's one-liner, written the house way: lower case, trailing off. */
export function trailing(text: string | undefined): string {
  if (!text) return "notes to come…";
  return `${text.replace(/[.\s]+$/, "").toLowerCase()}…`;
}

/** Matches the search box against name, notes, mood words and rooms. */
export function matchesQuery(s: DraftScent, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    scentName(s),
    s.collection,
    s.notes,
    s.tagline,
    s.description,
    ...(s.profile ?? []),
    ...(s.perfectFor ?? []),
    ...(s.pyramid ? [...s.pyramid.top, ...s.pyramid.heart, ...s.pyramid.base] : []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return q.split(/\s+/).every((word) => haystack.includes(word));
}
