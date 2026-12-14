import { describe, it, expect } from "vitest";
import { locales } from "@/i18n/config";
import { localeUrl, resolveSiteUrl, siteUrl } from "./site";

describe("Site module", () => {
  describe("resolveSiteUrl", () => {
    it.each([undefined, "", "   "])(
      "falls back to the production domain for %j",
      (value) => {
        expect(resolveSiteUrl(value)).toBe("https://mlaureano.com.br");
      },
    );

    it.each([
      "https://example.com",
      "https://example.com/",
      "https://example.com//",
      "  https://example.com/  ",
    ])("normalizes %j to https://example.com", (value) => {
      expect(resolveSiteUrl(value)).toBe("https://example.com");
    });

    it("keeps a path in the configured URL, without its trailing slash", () => {
      expect(resolveSiteUrl("https://example.com/portfolio/")).toBe(
        "https://example.com/portfolio",
      );
    });
  });

  describe("siteUrl", () => {
    it("is the resolved NEXT_PUBLIC_SITE_URL", () => {
      expect(siteUrl).toBe(resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL));
    });
  });

  describe("localeUrl", () => {
    it.each(locales)("builds the home URL of %s", (locale) => {
      expect(localeUrl(locale)).toBe(`${siteUrl}/${locale}`);
    });
  });
});
