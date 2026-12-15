import { describe, it, expect } from "vitest";
import { parseRange } from "./parseRange";

// 15 Dec, 20:30 in Brasília (UTC-3). Brasília days start at 03:00 UTC.
const now = new Date("2026-12-15T23:30:00Z");

describe("parseRange", () => {
  it("covers the last 7 whole Brasília days, today included, for 7d", () => {
    expect(parseRange("7d", now)).toEqual({
      key: "7d",
      start: new Date("2026-12-09T03:00:00Z"),
      end: new Date("2026-12-16T03:00:00Z"),
    });
  });

  it("covers the last 30 days for 30d", () => {
    expect(parseRange("30d", now)).toEqual({
      key: "30d",
      start: new Date("2026-11-16T03:00:00Z"),
      end: new Date("2026-12-16T03:00:00Z"),
    });
  });

  it("covers the last 90 days for 90d", () => {
    expect(parseRange("90d", now)).toEqual({
      key: "90d",
      start: new Date("2026-09-17T03:00:00Z"),
      end: new Date("2026-12-16T03:00:00Z"),
    });
  });

  it("defaults to 7d when the param is missing", () => {
    expect(parseRange(undefined, now).key).toBe("7d");
  });

  it("falls back to 7d for anything it doesn't know", () => {
    for (const param of ["", "1d", "7D", "365d", "30", "constructor"]) {
      expect(parseRange(param, now).key).toBe("7d");
    }
  });

  it("uses the first value when the param is repeated", () => {
    expect(parseRange(["30d", "90d"], now).key).toBe("30d");
  });

  it("ends on the Brasília day, which is still yesterday in the early UTC hours", () => {
    // 15 Dec 02:00 UTC is 14 Dec 23:00 in Brasília.
    expect(parseRange("7d", new Date("2026-12-15T02:00:00Z"))).toEqual({
      key: "7d",
      start: new Date("2026-12-08T03:00:00Z"),
      end: new Date("2026-12-15T03:00:00Z"),
    });
  });
});
