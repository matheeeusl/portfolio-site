import type { Site } from "@/types";
import { db } from "@/lib/db";
import type { Range } from "./parseRange";

/** Something that happened in a Visit, for its timeline. */
export type VisitEvent =
  | { kind: "page-view"; locale: string; at: Date }
  | { kind: "click"; target: string; at: Date };

export interface VisitSummary {
  id: string;
  source: string;
  deviceClass: string;
  startedAt: Date;
  /** Page Views and Clicks in the order they happened. */
  events: VisitEvent[];
}

/** How many Visits the list shows: the newest ones. */
const maxVisits = 50;

/**
 * The newest Visits to a Site that started in the range, optionally only
 * those from one Source, each with its timeline. Page Views and Clicks are capped per
 * Visit when recorded, so a timeline stays short.
 */
export async function readVisits({
  range,
  site,
  source,
}: {
  range: Range;
  site: Site;
  source?: string;
}): Promise<VisitSummary[]> {
  const visits = await db.visit.findMany({
    where: { startedAt: { gte: range.start, lt: range.end }, site, source },
    orderBy: [{ startedAt: "desc" }, { id: "desc" }],
    take: maxVisits,
    select: {
      id: true,
      source: true,
      deviceClass: true,
      startedAt: true,
      pageViews: { select: { locale: true, createdAt: true } },
      clicks: { select: { target: true, createdAt: true } },
    },
  });

  return visits.map(({ pageViews, clicks, ...visit }) => ({
    ...visit,
    events: [
      ...pageViews.map((p): VisitEvent => ({ kind: "page-view", locale: p.locale, at: p.createdAt })),
      ...clicks.map((c): VisitEvent => ({ kind: "click", target: c.target, at: c.createdAt })),
    ].sort(inOrder),
  }));
}

/** By time; at the same instant a Page View comes first, since the page loads before anything on it is clicked. */
function inOrder(a: VisitEvent, b: VisitEvent): number {
  return a.at.getTime() - b.at.getTime() || kindOrder[a.kind] - kindOrder[b.kind];
}

const kindOrder = { "page-view": 0, click: 1 } as const;
