import { describe, it, expect, vi } from "vitest";
import type { MatheusLocale } from "@/types";
import type { PersonalInfoView } from "@/lib/getResume";
import { getSite } from "@/i18n/sites";
import {
  getPersonJsonLd,
  localeUrl,
  resolveSiteUrl,
  siteName,
  siteUrl,
} from "./site";

const { mockPersonalInfo } = vi.hoisted(() => {
  const mockPersonalInfo = (locale: MatheusLocale): PersonalInfoView => ({
    name: "Mock Person",
    title: locale === "pt-BR" ? "Engenheira de Testes" : "Test Engineer",
    location: "Mock City, MC - Mockland",
    address: { locality: "Mock City", region: "MC", country: "XX" },
    email: "mock@example.com",
    github: "https://github.com/mock-person",
    linkedin: "https://linkedin.com/in/mock-person",
    bio: "Mock bio",
  });
  return { mockPersonalInfo };
});

vi.mock("@/lib/getResume", () => ({
  getResume: (locale: MatheusLocale) => ({ personalInfo: mockPersonalInfo(locale) }),
}));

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
    it.each(getSite("matheus").locales)("builds the home URL of %s under the Owner's Site", (locale) => {
      expect(localeUrl(locale)).toBe(`${siteUrl}/matheus/${locale}`);
    });
  });

  describe("siteName", () => {
    it("is the person's name from the resume", () => {
      expect(siteName).toBe("Mock Person");
    });
  });

  describe("getPersonJsonLd", () => {
    it("describes the person as a schema.org Person", () => {
      expect(getPersonJsonLd("en")).toMatchObject({
        "@context": "https://schema.org",
        "@type": "Person",
        name: "Mock Person",
        url: `${siteUrl}/matheus/en`,
        email: "mock@example.com",
      });
    });

    it("points at the home page in the given locale", () => {
      expect(getPersonJsonLd("pt-BR").url).toBe(`${siteUrl}/matheus/pt-BR`);
    });

    it.each([
      ["en", "Test Engineer"],
      ["pt-BR", "Engenheira de Testes"],
    ] as const)("uses the %s job title", (locale, jobTitle) => {
      expect(getPersonJsonLd(locale).jobTitle).toBe(jobTitle);
    });

    it("links the GitHub and LinkedIn profiles", () => {
      expect(getPersonJsonLd("en").sameAs).toEqual([
        "https://github.com/mock-person",
        "https://linkedin.com/in/mock-person",
      ]);
    });

    it("builds a PostalAddress from the structured address", () => {
      expect(getPersonJsonLd("en").address).toEqual({
        "@type": "PostalAddress",
        addressLocality: "Mock City",
        addressRegion: "MC",
        addressCountry: "XX",
      });
    });
  });
});
