import { db } from "@/lib/db";

/** A Visit id stops being accepted this long after the Visit started. */
const visitLifetimeMs = 24 * 60 * 60 * 1000;

/**
 * The Visit with this id if the server gave it out less than a day before
 * `now`, with how many Page Views and Clicks it has; otherwise null.
 */
export async function findLiveVisit(visitId: string, now: Date) {
  const visit = await db.visit.findUnique({
    where: { id: visitId },
    include: { _count: { select: { pageViews: true, clicks: true } } },
  });
  if (visit === null || now.getTime() - visit.startedAt.getTime() >= visitLifetimeMs) return null;
  return visit;
}
