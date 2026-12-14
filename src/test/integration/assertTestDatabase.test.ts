import { describe, it, expect } from "vitest";
import { assertTestDatabase } from "./assertTestDatabase";

describe("assertTestDatabase", () => {
  it("accepts a database whose name ends in _test", () => {
    const url = "postgresql://u:p@localhost:5433/portfolio_test";
    expect(assertTestDatabase(url)).toBe(url);
  });

  it.each([
    ["the dev database", "postgresql://u:p@localhost:5433/portfolio"],
    ["a production database", "postgresql://u:p@ep-x.neon.tech/neondb?sslmode=require"],
    ["a name that only contains _test", "postgresql://u:p@localhost:5433/portfolio_test_copy"],
  ])("refuses %s", (_name, url) => {
    expect(() => assertTestDatabase(url)).toThrow(/must end in _test/);
  });

  it("refuses a missing URL", () => {
    expect(() => assertTestDatabase(undefined)).toThrow(/need DATABASE_URL/);
  });
});
