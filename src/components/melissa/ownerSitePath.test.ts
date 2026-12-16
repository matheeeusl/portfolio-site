import { describe, it, expect } from "vitest";
import { ownerSitePath } from "./ownerSitePath";

describe("ownerSitePath", () => {
  it.each([
    ["pt-BR", "/matheus/pt-BR"],
    ["en", "/matheus/en"],
    // The Owner's Site has no Spanish: his default locale.
    ["es", "/matheus/pt-BR"],
  ] as const)("links her %s page to %s", (locale, path) => {
    expect(ownerSitePath(locale)).toBe(path);
  });
});
