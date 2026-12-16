import { describe, it, expect, vi } from "vitest";
import {
  melissaLocaleUrl,
  melissaOgLocale,
  melissaSiteName,
  getMelissaPersonJsonLd,
  serializeJsonLd,
} from "./melissaSite";
import { localeUrl, siteName, siteUrl } from "./site";

vi.mock("@/data/melissa", () => ({
  melissa: {
    name: { first: "Ana Maria", last: "Souza Lima" },
    contact: {
      email: "ana@example.com",
      linkedin: { url: "https://www.linkedin.com/in/ana/", handle: "ana" },
      instagram: { url: "https://www.instagram.com/ana/", handle: "@ana" },
    },
  },
}));

describe("Melissa's Site SEO facts", () => {
  it.each(["pt-BR", "en", "es"] as const)(
    "gives the absolute URL of her %s home page",
    (locale) => {
      expect(melissaLocaleUrl(locale)).toBe(`${siteUrl}/melissa/${locale}`);
    },
  );

  it.each([
    ["pt-BR", "pt_BR"],
    ["en", "en_US"],
    ["es", "es_ES"],
  ] as const)("maps %s to the Open Graph locale %s", (locale, og) => {
    expect(melissaOgLocale(locale)).toBe(og);
  });

  it("names her Site by her short name, the same in every language", () => {
    expect(melissaSiteName).toBe("Melissa Laureano");
  });

  describe("her schema.org Person", () => {
    it("describes her in the page's language, with her profiles", () => {
      expect(getMelissaPersonJsonLd("es")).toMatchObject({
        "@context": "https://schema.org",
        "@type": "Person",
        name: "Ana Maria Souza Lima",
        jobTitle: "Bibliotecaria y educadora",
        url: `${siteUrl}/melissa/es`,
        email: "ana@example.com",
        sameAs: [
          "https://www.linkedin.com/in/ana/",
          "https://www.instagram.com/ana/",
        ],
      });
    });

    it.each([
      ["pt-BR", "pt-BR"],
      ["en", "en"],
      // The Owner's Site has no Spanish: his default locale.
      ["es", "pt-BR"],
    ] as const)(
      "names the Owner as her spouse, linking his Site (%s)",
      (locale, ownerLocale) => {
        expect(getMelissaPersonJsonLd(locale).spouse).toEqual({
          "@type": "Person",
          name: siteName,
          url: localeUrl(ownerLocale),
        });
      },
    );
  });

  it("serializes JSON-LD so it can never close its script tag", () => {
    expect(serializeJsonLd({ note: "</script><b>" })).toBe(
      '{"note":"\\u003c/script>\\u003cb>"}',
    );
  });
});
