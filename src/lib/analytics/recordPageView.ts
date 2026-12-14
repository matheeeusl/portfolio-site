import type { Locale } from "@/types";
import { db } from "@/lib/db";
import { resolveLocale } from "@/i18n/config";
import { siteUrl } from "@/lib/site";
import { deviceClass } from "./deviceClass";
import { isBot } from "./isBot";
import { source } from "./source";

export interface PageViewInput {
  /** The page's path, e.g. /en. */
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
  | { kind: "rejected"; reason: "not-a-locale-page" | "unknown-visit" }
  | { kind: "capped" }
  | { kind: "bot" };

/** At most this many Page Views are kept per Visit; later ones are dropped. */
const maxPageViewsPerVisit = 10;

/** At most this many Visits start per UTC day; past it, recording pauses until midnight UTC. */
const maxVisitsPerDay = 5000;

const siteHost = new URL(siteUrl).hostname;

/** A Visit id stops being accepted this long after the Visit started. */
const visitLifetimeMs = 24 * 60 * 60 * 1000;

/** Records a Page View in its Visit, starting the Visit on the first one. */
export async function recordPageView(input: PageViewInput): Promise<PageViewResult> {
  const { path, now } = input;
  const locale = localeOfPage(path);
  if (locale === null) return { kind: "rejected", reason: "not-a-locale-page" };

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
    const visit = await db.visit.findUnique({
      where: { id: input.visitId },
      include: { _count: { select: { pageViews: true } } },
    });
    if (visit === null || now.getTime() - visit.startedAt.getTime() >= visitLifetimeMs) {
      return { kind: "rejected", reason: "unknown-visit" };
    }
    if (visit._count.pageViews >= maxPageViewsPerVisit) return { kind: "capped" };
    await db.pageView.create({ data: { visitId: input.visitId, locale, createdAt: now } });
    return { kind: "recorded", visitId: input.visitId };
  }

  const visitsToday = await db.visit.count({ where: { startedAt: { gte: startOfUtcDay(now) } } });
  if (visitsToday >= maxVisitsPerDay) return { kind: "capped" };

  const visit = await db.visit.create({
    data: {
      source: source({ ref: input.ref, referrer: input.referrer, siteHost }),
      deviceClass: deviceClass(input.userAgent ?? ""),
      startedAt: now,
      pageViews: { create: { locale, createdAt: now } },
    },
  });
  return { kind: "recorded", visitId: visit.id };
}

/**
 * The locale of a locale page's path (/en, /pt-BR), or null for any other
 * path. Wrong-case locales count as other paths: the proxy redirects them.
 */
function localeOfPage(path: string): Locale | null {
  if (!path.startsWith("/")) return null;
  const resolved = resolveLocale(path.slice(1));
  return resolved.kind === "locale" ? resolved.locale : null;
}

function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}
