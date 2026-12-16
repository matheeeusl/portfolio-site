import { describe, it, expect } from "vitest";
import { getSite, parseSite, siteOfSegment, sitePath, sites } from "./sites";

describe("Site module", () => {
  it("has the Owner's Site and Melissa's Site", () => {
    expect(sites).toEqual(["matheus", "melissa"]);
  });

  it("puts the Owner's Site at /matheus in en and pt-BR, pt-BR first by default", () => {
    expect(getSite("matheus")).toEqual({
      basePath: "/matheus",
      name: "Matheus Laureano",
      locales: ["en", "pt-BR"],
      defaultLocale: "pt-BR",
    });
  });

  it("puts Melissa's Site at /melissa in pt-BR, en and es, pt-BR by default", () => {
    expect(getSite("melissa")).toEqual({
      basePath: "/melissa",
      name: "Melissa Laureano",
      locales: ["pt-BR", "en", "es"],
      defaultLocale: "pt-BR",
    });
  });

  it.each(sites)("lists the default locale of %s among its locales", (site) => {
    const { locales, defaultLocale } = getSite(site);

    expect(locales).toContain(defaultLocale);
  });

  it.each([
    ["matheus", "en", "/matheus/en"],
    ["matheus", "pt-BR", "/matheus/pt-BR"],
    ["melissa", "es", "/melissa/es"],
  ] as const)("puts the %s home page in %s at %s", (site, locale, path) => {
    expect(sitePath(site, locale)).toBe(path);
  });

  describe("parseSite", () => {
    it.each(["matheus", "melissa"])("accepts %s", (value) => {
      expect(parseSite(value)).toBe(value);
    });

    it.each(["", "Matheus", "mel", "site:matheus", "constructor"])("rejects %j", (value) => {
      expect(parseSite(value)).toBeNull();
    });
  });

  describe("siteOfSegment", () => {
    it.each([
      ["matheus", "matheus"],
      ["Matheus", "matheus"],
      ["MATHEUS", "matheus"],
      ["melissa", "melissa"],
      ["Melissa", "melissa"],
    ] as const)("finds the Site named by %s, in any case", (segment, site) => {
      expect(siteOfSegment(segment)).toEqual({ site, alias: false });
    });

    it.each(["mel", "MEL", "Mel"])("finds Melissa's Site by the alias %s", (segment) => {
      expect(siteOfSegment(segment)).toEqual({ site: "melissa", alias: true });
    });

    it.each(["", "en", "matheusx", "meli", "backstage", "constructor", "__proto__"])(
      "finds no Site for %j",
      (segment) => {
        expect(siteOfSegment(segment)).toBeNull();
      },
    );
  });
});
