import { describe, it, expect } from "vitest";
import { parseRange } from "./parseRange";

// Late on 15 Dec in UTC; still 14 Dec in São Paulo (UTC-3), so a local-time
// implementation would end the range a day early.
const now = new Date("2026-12-15T23:30:00Z");

describe("parseRange", () => {
  it("covers the last 7 whole UTC days, today included, for 7d", () => {
    expect(parseRange("7d", now)).toEqual({
      key: "7d",
      start: new Date("2026-12-09T00:00:00Z"),
      end: new Date("2026-12-16T00:00:00Z"),
    });
  });

  it("covers the last 30 days for 30d", () => {
    expect(parseRange("30d", now)).toEqual({
      key: "30d",
      start: new Date("2026-11-16T00:00:00Z"),
      end: new Date("2026-12-16T00:00:00Z"),
    });
  });

  it("covers the last 90 days for 90d", () => {
    expect(parseRange("90d", now)).toEqual({
      key: "90d",
      start: new Date("2026-09-17T00:00:00Z"),
      end: new Date("2026-12-16T00:00:00Z"),
    });
  });

  it("defaults to 30d when the param is missing", () => {
    expect(parseRange(undefined, now).key).toBe("30d");
  });

  it("falls back to 30d for anything it doesn't know", () => {
    for (const param of ["", "1d", "7D", "365d", "30", "constructor"]) {
      expect(parseRange(param, now).key).toBe("30d");
    }
  });

  it("uses the first value when the param is repeated", () => {
    expect(parseRange(["7d", "90d"], now).key).toBe("7d");
  });

  it("starts a range at midnight UTC even just after midnight", () => {
    const justAfter = new Date("2026-12-15T00:00:01Z");
    expect(parseRange("7d", justAfter)).toEqual({
      key: "7d",
      start: new Date("2026-12-09T00:00:00Z"),
      end: new Date("2026-12-16T00:00:00Z"),
    });
  });
});
