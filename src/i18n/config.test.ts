import { describe, it, expect } from "vitest";
import { defaultLocale, locales, resolveLocale } from "./config";

describe("Locale module", () => {
  it("has a default locale that is one of the supported locales", () => {
    expect(locales).toContain(defaultLocale);
  });

  describe("resolveLocale", () => {
    it.each(["en", "pt-BR"])("resolves %s to itself", (segment) => {
      expect(resolveLocale(segment)).toEqual({
        kind: "locale",
        locale: segment,
      });
    });

    it.each([
      ["EN", "en"],
      ["En", "en"],
      ["pt-br", "pt-BR"],
      ["PT-BR", "pt-BR"],
    ])("redirects %s to the canonical %s", (segment, canonical) => {
      expect(resolveLocale(segment)).toEqual({
        kind: "redirect",
        locale: canonical,
      });
    });

    it.each([
      "fr",
      "en-US",
      "EN-US",
      "pt",
      "favicon.ico",
      "",
      " ",
      " en",
      "en ",
    ])("does not find %j", (segment) => {
      expect(resolveLocale(segment)).toEqual({ kind: "not-found" });
    });
  });
});
