import { describe, it, expect } from "vitest";
import type { MatheusLocale } from "@/types";
import { getLocaleInfo, resolveLocale } from "./config";
import { getSite } from "./sites";

const { locales } = getSite("matheus");

describe("Locale module", () => {
  describe("resolveLocale", () => {
    it.each([
      ["matheus", "en"],
      ["matheus", "pt-BR"],
      ["melissa", "pt-BR"],
      ["melissa", "en"],
      ["melissa", "es"],
    ] as const)("resolves %s's %s to itself", (site, segment) => {
      expect(resolveLocale(site, segment)).toEqual({
        kind: "locale",
        locale: segment,
      });
    });

    it.each([
      ["matheus", "EN", "en"],
      ["matheus", "En", "en"],
      ["matheus", "pt-br", "pt-BR"],
      ["matheus", "PT-BR", "pt-BR"],
      ["melissa", "ES", "es"],
      ["melissa", "Pt-Br", "pt-BR"],
    ] as const)("redirects %s's %s to the canonical %s", (site, segment, canonical) => {
      expect(resolveLocale(site, segment)).toEqual({
        kind: "redirect",
        locale: canonical,
      });
    });

    it.each(["es", "ES"])("does not find %j on the Owner's Site, which has no Spanish", (segment) => {
      expect(resolveLocale("matheus", segment)).toEqual({ kind: "not-found" });
    });

    it.each(["fr", "en-US", "EN-US", "pt", "favicon.ico", "", " ", " en", "en "])(
      "does not find %j on either Site",
      (segment) => {
        expect(resolveLocale("matheus", segment)).toEqual({ kind: "not-found" });
        expect(resolveLocale("melissa", segment)).toEqual({ kind: "not-found" });
      },
    );
  });

  describe("getLocaleInfo (the Owner's language switch)", () => {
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
        const seen = new Set<MatheusLocale>([start]);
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
