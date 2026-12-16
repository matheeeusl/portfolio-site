import type { Site } from "@/types";
import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";
import { addDays, backstageTimeZone, brasiliaDay } from "./backstageTime";
import type { Range } from "./parseRange";

export interface Count {
  key: string;
  count: number;
}

export interface SourceCount {
  source: string;
  visits: number;
  /** Engaged Visits from this Source (isEngagedClick). */
  engaged: number;
}

export interface DayCount {
  /** A Brasília day, `YYYY-MM-DD`. */
  day: string;
  visits: number;
  engaged: number;
}

/** Click Targets by kind, in the order Backstage shows them: what people acted on first. */
export const clickGroups = ["project", "contact", "site", "resume", "section"] as const;
export type ClickGroup = (typeof clickGroups)[number];

export interface Dashboard {
  /** One entry per Brasília day of the range, days without any as 0. */
  visitsPerDay: DayCount[];
  /** Every Source with Visits to the Site in the range, filtered or not, most Visits first. */
  sources: SourceCount[];
  /** Only groups with Clicks; each group's targets most clicked first. */
  clicks: { group: ClickGroup; targets: Count[] }[];
  pageViewsPerLocale: Count[];
  visitsPerDeviceClass: Count[];
  /** Summed over the stored (UTC) days the range covers; bots have no Source or Site: domain-wide. */
  botViews: number;
  /** When the Site's newest Visit started, in or out of the range, or null if there are none. */
  lastVisitAt: Date | null;
}

/**
 * Everything the Backstage dashboard shows for one Site and range, optionally
 * for one Source, counted in the database. "Engaged" repeats isEngagedClick's
 * rule: a Click on anything but a section link. Bot Views stay domain-wide.
 */
export async function readDashboard({
  range: { start, end },
  site,
  source,
}: {
  range: Range;
  site: Site;
  source?: string;
}): Promise<Dashboard> {
  const sourceParam = source ?? null;
  const inRange = { gte: start, lt: end };

  const [perDay, sources, perTarget, perLocale, perDeviceClass, bots, last] = await Promise.all([
    db.$queryRaw<DayCount[]>`
      SELECT to_char(("startedAt" AT TIME ZONE 'UTC') AT TIME ZONE ${backstageTimeZone}, 'YYYY-MM-DD') AS day,
             count(*)::int AS visits,
             (count(*) FILTER (WHERE ${engagedSql}))::int AS engaged
      FROM "Visit" v
      WHERE v.site = ${site} AND v."startedAt" >= ${start} AND v."startedAt" < ${end}
        AND (${sourceParam}::text IS NULL OR v.source = ${sourceParam})
      GROUP BY day`,
    db.$queryRaw<SourceCount[]>`
      SELECT v.source,
             count(*)::int AS visits,
             (count(*) FILTER (WHERE ${engagedSql}))::int AS engaged
      FROM "Visit" v
      WHERE v.site = ${site} AND v."startedAt" >= ${start} AND v."startedAt" < ${end}
      GROUP BY v.source`,
    db.click.groupBy({
      by: ["target"],
      where: { createdAt: inRange, visit: { site, source } },
      _count: { _all: true },
    }),
    db.pageView.groupBy({
      by: ["locale"],
      where: { createdAt: inRange, visit: { site, source } },
      _count: { _all: true },
    }),
    db.visit.groupBy({
      by: ["deviceClass"],
      where: { startedAt: inRange, site, source },
      _count: { _all: true },
    }),
    db.botViewDay.aggregate({
      where: { day: { gte: utcDate(brasiliaDay(start)), lt: utcDate(brasiliaDay(end)) } },
      _sum: { count: true },
    }),
    db.visit.findFirst({ where: { site, source }, orderBy: { startedAt: "desc" }, select: { startedAt: true } }),
  ]);

  const onDay = new Map(perDay.map((row) => [row.day, row]));
  const visitsPerDay = daysOf(start, end).map((day) => ({
    day,
    visits: onDay.get(day)?.visits ?? 0,
    engaged: onDay.get(day)?.engaged ?? 0,
  }));

  const targets = mostFirst(perTarget.map((row) => ({ key: row.target, count: row._count._all })));
  const clicks = clickGroups
    .map((group) => ({ group, targets: targets.filter((t) => t.key.startsWith(`${group}:`)) }))
    .filter(({ targets }) => targets.length > 0);

  return {
    visitsPerDay,
    sources: [...sources].sort((a, b) => b.visits - a.visits || a.source.localeCompare(b.source)),
    clicks,
    pageViewsPerLocale: mostFirst(perLocale.map((row) => ({ key: row.locale, count: row._count._all }))),
    visitsPerDeviceClass: mostFirst(perDeviceClass.map((row) => ({ key: row.deviceClass, count: row._count._all }))),
    botViews: bots._sum.count ?? 0,
    lastVisitAt: last?.startedAt ?? null,
  };
}

/** isEngagedClick in SQL, for a Visit aliased `v`. */
const engagedSql = Prisma.sql`EXISTS (
  SELECT 1 FROM "Click" c WHERE c."visitId" = v.id AND c.target NOT LIKE 'section:%'
)`;

/** Largest count first; ties by key, so the order is stable. */
function mostFirst(counts: Count[]): Count[] {
  return [...counts].sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
}

/** A `YYYY-MM-DD` day as midnight UTC, the way BotViewDay stores it. */
function utcDate(day: string): Date {
  return new Date(`${day}T00:00:00Z`);
}

/** The Brasília days from start (inclusive) to end (exclusive), as `YYYY-MM-DD`. */
function daysOf(start: Date, end: Date): string[] {
  const days: string[] = [];
  const last = brasiliaDay(end);
  for (let day = brasiliaDay(start); day !== last; day = addDays(day, 1)) days.push(day);
  return days;
}
