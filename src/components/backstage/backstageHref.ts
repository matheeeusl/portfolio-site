import type { Site } from "@/types";
import { parseSite } from "@/i18n/sites";
import { defaultRange } from "@/lib/backstage/parseRange";
import type { RangeKey } from "@/lib/backstage/parseRange";

/** Backstage's two tabs; Breakdown is the default. */
export type BackstageView = "breakdown" | "visits";

/** Reads `?view=`: `visits`, else the Breakdown. */
export function parseView(param: string | string[] | undefined): BackstageView {
  const value = Array.isArray(param) ? param[0] : param;
  return value === "visits" ? "visits" : "breakdown";
}

/** The Site Backstage shows when `?site=` names none. */
export const defaultBackstageSite: Site = "matheus";

/** Reads `?site=`: a Site's exact name, else the Owner's Site. */
export function parseBackstageSite(param: string | string[] | undefined): Site {
  const value = Array.isArray(param) ? param[0] : param;
  return (value === undefined ? null : parseSite(value)) ?? defaultBackstageSite;
}

/** Backstage's URL for a Site, a range, an optional Source and a tab, leaving out the defaults. */
export function backstageHref({
  site = defaultBackstageSite,
  range,
  source,
  view,
}: {
  site?: Site;
  range: RangeKey;
  source?: string;
  view?: BackstageView;
}): string {
  const params = new URLSearchParams();
  if (site !== defaultBackstageSite) params.set("site", site);
  if (range !== defaultRange) params.set("range", range);
  if (source !== undefined) params.set("source", source);
  if (view === "visits") params.set("view", view);
  const query = params.toString();
  return query === "" ? "/backstage" : `/backstage?${query}`;
}
