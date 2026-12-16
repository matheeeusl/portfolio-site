import type { Locale, Site } from "@/types";
import { db } from "@/lib/db";
import { resolveLocale } from "@/i18n/config";
import { siteUrl } from "@/lib/site";
import { getSite, sites } from "@/i18n/sites";
import { deviceClass } from "./deviceClass";
import { isBot } from "./isBot";
import { findLiveVisit } from "./liveVisit";
import { source } from "./source";

export interface PageViewInput {
  /** The page's path, e.g. /matheus/en or /melissa/es. */
  path: string;
  /** The Visit id the server gave this page load, absent on its first Page View. */
  visitId?: string;
  ref: string | null;
  referrer: string | null;
  userAgent: string | null;
  now: Date;
}

export type PageViewResult =
  | { kind: "recorded"; visitId: string }
  | { kind: "rejected"; reason: "not-a-locale-page" | "unknown-visit" | "other-site" }
  | { kind: "capped" }
  | { kind: "bot" };

/** At most this many Page Views are kept per Visit; later ones are dropped. */
const maxPageViewsPerVisit = 10;

/** At most this many Visits start per UTC day; past it, recording pauses until midnight UTC. */
const maxVisitsPerDay = 5000;

const siteHost = new URL(siteUrl).hostname;

const sitePaths = Object.fromEntries(sites.map((site) => [site, getSite(site).basePath])) as Record<
  Site,
  string
>;

/** Records a Page View in its Visit, starting the Visit on the first one. */
export async function recordPageView(input: PageViewInput): Promise<PageViewResult> {
  const { path, now } = input;
  const page = localePage(path);
  if (page === null) return { kind: "rejected", reason: "not-a-locale-page" };
  const { site, locale } = page;

  if (isBot(input.userAgent)) {
    const day = startOfUtcDay(now);
    await db.botViewDay.upsert({
      where: { day },
      create: { day, count: 1 },
      update: { count: { increment: 1 } },
    });
    return { kind: "bot" };
  }

  if (input.visitId !== undefined) {
    const visit = await findLiveVisit(input.visitId, now);
    if (visit === null) return { kind: "rejected", reason: "unknown-visit" };
    // Crossing Sites is a full page load, so it can't happen within a Visit.
    if (visit.site !== site) return { kind: "rejected", reason: "other-site" };
    if (visit._count.pageViews >= maxPageViewsPerVisit) return { kind: "capped" };
    await db.pageView.create({ data: { visitId: input.visitId, locale, createdAt: now } });
    return { kind: "recorded", visitId: input.visitId };
  }

  const visitsToday = await db.visit.count({ where: { startedAt: { gte: startOfUtcDay(now) } } });
  if (visitsToday >= maxVisitsPerDay) return { kind: "capped" };

  const visit = await db.visit.create({
    data: {
      site,
      source: source({ ref: input.ref, referrer: input.referrer, siteHost, site, sitePaths }),
      deviceClass: deviceClass(input.userAgent ?? ""),
      startedAt: now,
      pageViews: { create: { locale, createdAt: now } },
    },
  });
  return { kind: "recorded", visitId: visit.id };
}

/**
 * The Site and locale of a Site's locale page path (/matheus/en, /melissa/es),
 * or null for any other path. Old root paths and wrong-case ones count as other
 * paths: the proxy redirects them.
 */
function localePage(path: string): { site: Site; locale: Locale } | null {
  for (const site of sites) {
    const prefix = `${getSite(site).basePath}/`;
    if (!path.startsWith(prefix)) continue;
    const resolved = resolveLocale(site, path.slice(prefix.length));
    return resolved.kind === "locale" ? { site, locale: resolved.locale } : null;
  }
  return null;
}

function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}
