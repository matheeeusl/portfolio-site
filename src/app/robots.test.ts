import { describe, it, expect } from "vitest";
import robots from "./robots";
import { siteUrl } from "@/lib/site";

describe("robots.txt", () => {
  it("lets crawlers in everywhere but the API, so they can read Backstage's noindex", () => {
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/", disallow: ["/api/"] },
      sitemap: `${siteUrl}/sitemap.xml`,
    });
  });
});
