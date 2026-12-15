import { addDays, brasiliaDay, startOfBrasiliaDay } from "./backstageTime";

const rangeDays = { "7d": 7, "30d": 30, "90d": 90 } as const;

export type RangeKey = keyof typeof rangeDays;

export const defaultRange: RangeKey = "7d";

/** Whole Brasília days ending today: from `start` (inclusive) to `end` (exclusive). */
export interface Range {
  key: RangeKey;
  start: Date;
  end: Date;
}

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

  const today = brasiliaDay(now);
  return {
    key,
    start: startOfBrasiliaDay(addDays(today, 1 - rangeDays[key])),
    end: startOfBrasiliaDay(addDays(today, 1)),
  };
}
