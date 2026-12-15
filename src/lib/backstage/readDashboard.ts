import { db } from "@/lib/db";
import type { Range } from "./parseRange";

export interface Count {
  key: string;
  count: number;
}

export interface SourceCount {
  source: string;
  visits: number;
  /** Visits from this Source with at least one Click. */
  visitsWithClick: number;
}

/** Click Targets by kind, in the order the dashboard shows them. */
export const clickGroups = ["section", "project", "contact", "resume"] as const;
export type ClickGroup = (typeof clickGroups)[number];

export interface Dashboard {
  /** One entry per UTC day of the range, `YYYY-MM-DD`, days without any as 0. */
  pageViewsPerDay: { day: string; count: number }[];
  pageViewsPerLocale: Count[];
  pageViewsPerDeviceClass: Count[];
  /** Visits that started in the range, per Source. */
  sources: SourceCount[];
  /** Only groups with Clicks; each group's targets most clicked first. */
  clicks: { group: ClickGroup; targets: Count[] }[];
  botViews: number;
}

const dayMs = 24 * 60 * 60 * 1000;

/** Everything the Backstage dashboard shows for a range, counted in the database. */
export async function readDashboard({ start, end }: Range): Promise<Dashboard> {
  const [perDay, perLocale, perDeviceClass, sources, perTarget, bots] = await Promise.all([
    db.$queryRaw<{ day: string; count: number }[]>`
      SELECT to_char("createdAt", 'YYYY-MM-DD') AS day, count(*)::int AS count
      FROM "PageView"
      WHERE "createdAt" >= ${start} AND "createdAt" < ${end}
      GROUP BY day`,
    db.pageView.groupBy({
      by: ["locale"],
      where: { createdAt: { gte: start, lt: end } },
      _count: { _all: true },
    }),
    db.$queryRaw<Count[]>`
      SELECT v."deviceClass" AS key, count(*)::int AS count
      FROM "PageView" p JOIN "Visit" v ON v.id = p."visitId"
      WHERE p."createdAt" >= ${start} AND p."createdAt" < ${end}
      GROUP BY v."deviceClass"`,
    db.$queryRaw<SourceCount[]>`
      SELECT v.source,
             count(*)::int AS visits,
             (count(*) FILTER (
               WHERE EXISTS (SELECT 1 FROM "Click" c WHERE c."visitId" = v.id)
             ))::int AS "visitsWithClick"
      FROM "Visit" v
      WHERE v."startedAt" >= ${start} AND v."startedAt" < ${end}
      GROUP BY v.source`,
    db.click.groupBy({
      by: ["target"],
      where: { createdAt: { gte: start, lt: end } },
      _count: { _all: true },
    }),
    db.botViewDay.aggregate({
      where: { day: { gte: start, lt: end } },
      _sum: { count: true },
    }),
  ]);

  const countOnDay = new Map(perDay.map((row) => [row.day, row.count]));
  const pageViewsPerDay = daysOf(start, end).map((day) => ({ day, count: countOnDay.get(day) ?? 0 }));

  const targets = mostFirst(perTarget.map((row) => ({ key: row.target, count: row._count._all })));
  const clicks = clickGroups
    .map((group) => ({ group, targets: targets.filter((t) => t.key.startsWith(`${group}:`)) }))
    .filter(({ targets }) => targets.length > 0);

  return {
    pageViewsPerDay,
    pageViewsPerLocale: mostFirst(perLocale.map((row) => ({ key: row.locale, count: row._count._all }))),
    pageViewsPerDeviceClass: mostFirst(perDeviceClass),
    sources: [...sources].sort(
      (a, b) => b.visits - a.visits || a.source.localeCompare(b.source),
    ),
    clicks,
    botViews: bots._sum.count ?? 0,
  };
}

/** Largest count first; ties by key, so the order is stable. */
function mostFirst(counts: Count[]): Count[] {
  return [...counts].sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
}

/** The UTC days from start (inclusive) to end (exclusive), as `YYYY-MM-DD`. */
function daysOf(start: Date, end: Date): string[] {
  const days: string[] = [];
  for (let t = start.getTime(); t < end.getTime(); t += dayMs) {
    days.push(new Date(t).toISOString().slice(0, 10));
  }
  return days;
}
