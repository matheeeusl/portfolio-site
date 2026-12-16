import { describe, it, expect } from "vitest";
import type { CatalogEntry } from "@/data/melissa";
import { formatYears, newestFirst } from "./catalogEntries";

describe("formatYears", () => {
  it("writes a single year", () => {
    expect(formatYears({ start: 2026 })).toBe("2026");
  });

  it("writes a span with an en dash", () => {
    expect(formatYears({ start: 2024, end: 2025 })).toBe("2024–2025");
  });

  it("writes one year when a span starts and ends in it", () => {
    expect(formatYears({ start: 2021, end: 2021 })).toBe("2021");
  });

  it("has nothing to write when the years are unknown", () => {
    expect(formatYears(undefined)).toBeNull();
  });
});

describe("newestFirst", () => {
  const entry = (
    id: CatalogEntry["id"],
    years?: CatalogEntry["years"],
  ): CatalogEntry => ({
    id,
    callNumber: "000",
    years,
  });

  it("puts the most recent post first, by its last year", () => {
    const sorted = newestFirst([
      entry("criativo", { start: 2021 }),
      entry("fatima", { start: 2020, end: 2025 }),
      entry("catarinense", { start: 2026 }),
    ]);

    expect(sorted.map((e) => e.id)).toEqual([
      "catarinense",
      "fatima",
      "criativo",
    ]);
  });

  it("breaks a tie on the last year by the later start", () => {
    const sorted = newestFirst([
      entry("fatima", { start: 2020, end: 2025 }),
      entry("balneario", { start: 2024, end: 2025 }),
    ]);

    expect(sorted.map((e) => e.id)).toEqual(["balneario", "fatima"]);
  });

  it("keeps posts with unknown years last, in the order given", () => {
    const sorted = newestFirst([
      entry("bakery"),
      entry("criativo", { start: 2021 }),
      entry("masc"),
    ]);

    expect(sorted.map((e) => e.id)).toEqual(["criativo", "bakery", "masc"]);
  });

  it("leaves the list it was given alone", () => {
    const list = [
      entry("criativo", { start: 2021 }),
      entry("catarinense", { start: 2026 }),
    ];
    newestFirst(list);

    expect(list.map((e) => e.id)).toEqual(["criativo", "catarinense"]);
  });
});
