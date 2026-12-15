import { defaultRange } from "@/lib/backstage/parseRange";
import type { RangeKey } from "@/lib/backstage/parseRange";

/** Backstage's two tabs; Breakdown is the default. */
export type BackstageView = "breakdown" | "visits";

/** Reads `?view=`: `visits`, else the Breakdown. */
export function parseView(param: string | string[] | undefined): BackstageView {
  const value = Array.isArray(param) ? param[0] : param;
  return value === "visits" ? "visits" : "breakdown";
}

/** Backstage's URL for a range, an optional Source and a tab, leaving out the defaults. */
export function backstageHref({ range, source, view }: { range: RangeKey; source?: string; view?: BackstageView }): string {
  const params = new URLSearchParams();
  if (range !== defaultRange) params.set("range", range);
  if (source !== undefined) params.set("source", source);
  if (view === "visits") params.set("view", view);
  const query = params.toString();
  return query === "" ? "/backstage" : `/backstage?${query}`;
}
