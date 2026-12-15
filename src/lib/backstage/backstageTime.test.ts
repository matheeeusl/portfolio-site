import { describe, it, expect } from "vitest";
import { addDays, brasiliaDay, clockTime, dayHeading, friendlyTime, fullTime, startOfBrasiliaDay } from "./backstageTime";

// Tue 15 Dec 2026, 16:00 in Brasília (UTC-3).
const now = new Date("2026-12-15T19:00:00Z");
const ago = (ms: number) => new Date(now.getTime() - ms);
const s = 1000;
const min = 60 * s;
const h = 60 * min;

describe("brasiliaDay", () => {
  it("names the Brasília day, which starts at 03:00 UTC", () => {
    expect(brasiliaDay(new Date("2026-12-15T02:59:59Z"))).toBe("2026-12-14");
    expect(brasiliaDay(new Date("2026-12-15T03:00:00Z"))).toBe("2026-12-15");
  });
});

describe("startOfBrasiliaDay", () => {
  it("is Brasília midnight of the day", () => {
    expect(startOfBrasiliaDay("2026-12-15")).toEqual(new Date("2026-12-15T03:00:00Z"));
    expect(startOfBrasiliaDay("2027-01-01")).toEqual(new Date("2027-01-01T03:00:00Z"));
  });
});

describe("addDays", () => {
  it("steps whole days, across months and years", () => {
    expect(addDays("2026-12-15", 1)).toBe("2026-12-16");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
});

describe("friendlyTime", () => {
  it("says just now under a minute", () => {
    expect(friendlyTime(ago(30 * s), now)).toBe("just now");
    expect(friendlyTime(ago(59 * s), now)).toBe("just now");
  });

  it("counts minutes under an hour", () => {
    expect(friendlyTime(ago(1 * min), now)).toBe("1 min ago");
    expect(friendlyTime(ago(59 * min), now)).toBe("59 min ago");
  });

  it("counts hours under 12 hours", () => {
    expect(friendlyTime(ago(1 * h), now)).toBe("1 h ago");
    expect(friendlyTime(ago(11 * h + 59 * min), now)).toBe("11 h ago");
  });

  it("says today with the time from 12 hours on, back to Brasília midnight", () => {
    expect(friendlyTime(new Date("2026-12-15T06:30:00Z"), now)).toBe("today 03:30");
    expect(friendlyTime(new Date("2026-12-15T03:10:00Z"), now)).toBe("today 00:10");
  });

  it("says yesterday for the Brasília day before", () => {
    expect(friendlyTime(new Date("2026-12-15T02:50:00Z"), now)).toBe("yesterday 23:50");
  });

  it("gives the weekday within the last few days", () => {
    expect(friendlyTime(new Date("2026-12-11T15:00:00Z"), now)).toBe("Fri 12:00");
  });

  it("gives the date for older times, the year only when it isn't this one", () => {
    expect(friendlyTime(new Date("2026-12-01T00:40:00Z"), now)).toBe("Mon, 30 Nov 21:40");
    expect(friendlyTime(new Date("2025-12-14T21:40:00Z"), now)).toBe("Sun, 14 Dec 2025 18:40");
  });
});

describe("dayHeading", () => {
  it("says Today and Yesterday, else the weekday and date", () => {
    expect(dayHeading("2026-12-15", now)).toBe("Today");
    expect(dayHeading("2026-12-14", now)).toBe("Yesterday");
    expect(dayHeading("2026-12-10", now)).toBe("Thu, 10 Dec");
    expect(dayHeading("2025-12-31", now)).toBe("Wed, 31 Dec 2025");
  });
});

describe("clockTime and fullTime", () => {
  it("give the Brasília time, and the full timestamp for hover", () => {
    const date = new Date("2026-12-15T00:40:00Z");
    expect(clockTime(date)).toBe("21:40");
    expect(fullTime(date)).toBe("Mon, 14 Dec 2026 21:40 (Brasília)");
  });

  it("writes midnight as 00:00", () => {
    expect(clockTime(new Date("2026-12-15T03:00:00Z"))).toBe("00:00");
  });
});
