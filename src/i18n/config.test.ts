import { describe, it, expect } from "vitest";
import type { Locale } from "@/types";
import { defaultLocale, getLocaleInfo, locales, resolveLocale } from "./config";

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

  describe("getLocaleInfo", () => {
    it.each(locales)("gives %s a label, a flag and an Open Graph code", (locale) => {
      const info = getLocaleInfo(locale);

      expect(info.label.trim()).toBeTruthy();
      expect(info.flag).toMatch(/^\/.+\.svg$/);
      expect(info.ogLocale).toMatch(/^[a-z]{2}_[A-Z]{2}$/);
    });

    it.each([
      ["en", "English", "en_US"],
      ["pt-BR", "Português", "pt_BR"],
    ] as const)("describes %s as %s (%s)", (locale, label, ogLocale) => {
      expect(getLocaleInfo(locale)).toMatchObject({ label, ogLocale });
    });

    it.each(locales)("never switches %s to itself", (locale) => {
      const target = getLocaleInfo(locale).switchTo;

      expect(target).not.toBe(locale);
      expect(locales).toContain(target);
    });

    it("reaches every locale from any locale through the switcher", () => {
      for (const start of locales) {
        const seen = new Set<Locale>([start]);
        let current = getLocaleInfo(start).switchTo;
        while (!seen.has(current)) {
          seen.add(current);
          current = getLocaleInfo(current).switchTo;
        }

        expect([...seen].sort()).toEqual([...locales].sort());
      }
    });
  });
});
