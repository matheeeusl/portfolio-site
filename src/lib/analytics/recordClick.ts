import { db } from "@/lib/db";
import { parseSite } from "@/i18n/sites";
import { isAnyClickTarget, parseClickTarget } from "./clickTarget";
import { isBot } from "./isBot";
import { findLiveVisit } from "./liveVisit";

export interface ClickInput {
  /** The Visit id the server gave this page load. */
  visitId: string;
  /** The clicked element's Click Target key, as the client sent it. */
  target: string;
  userAgent: string | null;
  now: Date;
}

export type ClickResult =
  | { kind: "recorded" }
  | { kind: "rejected"; reason: "unknown-target" | "unknown-visit" }
  | { kind: "capped" }
  | { kind: "bot" };

/** At most this many Clicks are kept per Visit; later ones are dropped. */
const maxClicksPerVisit = 50;

/**
 * Records a Click in its Visit, when the Visit's Site has the Click Target. A
 * bot's Click is dropped: Bot Views are page loads only.
 */
export async function recordClick(input: ClickInput): Promise<ClickResult> {
  // Checked before any database work; the Visit's own Site is checked below.
  if (!isAnyClickTarget(input.target)) return { kind: "rejected", reason: "unknown-target" };
  if (isBot(input.userAgent)) return { kind: "bot" };

  const visit = await findLiveVisit(input.visitId, input.now);
  if (visit === null) return { kind: "rejected", reason: "unknown-visit" };
  const site = parseSite(visit.site);
  const target = site === null ? null : parseClickTarget(site, input.target);
  if (target === null) return { kind: "rejected", reason: "unknown-target" };
  if (visit._count.clicks >= maxClicksPerVisit) return { kind: "capped" };

  await db.click.create({ data: { visitId: visit.id, target, createdAt: input.now } });
  return { kind: "recorded" };
}
