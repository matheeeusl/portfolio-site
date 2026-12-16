import type { CatalogEntry } from "@/data/melissa";

/** "2026" or "2024–2025"; null when the years are unknown. */
export function formatYears(years: CatalogEntry["years"]): string | null {
  if (!years) return null;
  const { start, end } = years;
  return end === undefined || end === start ? String(start) : `${start}–${end}`;
}

/**
 * Her posts newest first: by the last year, then the later start. Posts with
 * unknown years go last, in the order given. Returns a new list.
 */
export function newestFirst(entries: readonly CatalogEntry[]): CatalogEntry[] {
  const dated = entries.filter((entry) => entry.years);
  const undated = entries.filter((entry) => !entry.years);
  const last = (entry: CatalogEntry) => entry.years!.end ?? entry.years!.start;

  return [
    ...dated.sort(
      (a, b) => last(b) - last(a) || b.years!.start - a.years!.start,
    ),
    ...undated,
  ];
}
