import { describe, it, expect } from "vitest";
import { siteUrl } from "@/lib/site";
import sitemap from "./sitemap";

describe("sitemap", () => {
  it("lists only the Owner's Site home pages", () => {
    expect(sitemap().map((entry) => entry.url)).toEqual([
      `${siteUrl}/matheus/en`,
      `${siteUrl}/matheus/pt-BR`,
    ]);
  });

  it("leaves Melissa's Site out until she approves it", () => {
    expect(sitemap().some((entry) => entry.url.includes("/melissa"))).toBe(false);
  });
});
