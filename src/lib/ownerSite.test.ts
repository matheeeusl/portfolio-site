import { describe, it, expect } from "vitest";
import { ownerLocalePath, ownerSitePath } from "./ownerSite";

describe("Owner's Site path", () => {
  it("lives under /matheus", () => {
    expect(ownerSitePath).toBe("/matheus");
  });

  it.each([
    ["en", "/matheus/en"],
    ["pt-BR", "/matheus/pt-BR"],
  ] as const)("puts the %s home page at %s", (locale, path) => {
    expect(ownerLocalePath(locale)).toBe(path);
  });
});
