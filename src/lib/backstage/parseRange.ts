const rangeDays = { "7d": 7, "30d": 30, "90d": 90 } as const;

export type RangeKey = keyof typeof rangeDays;

export const defaultRange: RangeKey = "30d";

/** Whole UTC days ending today: from `start` (inclusive) to `end` (exclusive). */
export interface Range {
  key: RangeKey;
  start: Date;
  end: Date;
}

const dayMs = 24 * 60 * 60 * 1000;

function isRangeKey(value: string): value is RangeKey {
  return Object.hasOwn(rangeDays, value);
}

/**
 * Reads Backstage's `?range=` param. Unknown or missing values fall back to
 * the default, so a hand-edited URL still shows something.
 */
export function parseRange(
  param: string | string[] | undefined,
  now: Date,
): Range {
  const value = Array.isArray(param) ? param[0] : param;
  const key = value !== undefined && isRangeKey(value) ? value : defaultRange;

  const today = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  const end = new Date(today + dayMs);
  const start = new Date(end.getTime() - rangeDays[key] * dayMs);

  return { key, start, end };
}
