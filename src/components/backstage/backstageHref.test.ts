import { describe, it, expect } from "vitest";
import { backstageHref, parseBackstageSite } from "./backstageHref";

describe("backstageHref", () => {
  it("leaves out the defaults: 7 days, all Sources, Breakdown", () => {
    expect(backstageHref({ range: "7d" })).toBe("/backstage");
    expect(backstageHref({ range: "7d", view: "breakdown" })).toBe("/backstage");
  });

  it("keeps the range, the Source and the view", () => {
    expect(backstageHref({ range: "30d", source: "linkedin", view: "visits" })).toBe(
      "/backstage?range=30d&source=linkedin&view=visits",
    );
  });

  it("keeps Melissa's Site, first, and leaves out the Owner's, the default", () => {
    expect(backstageHref({ site: "melissa", range: "30d", view: "visits" })).toBe(
      "/backstage?site=melissa&range=30d&view=visits",
    );
    expect(backstageHref({ site: "matheus", range: "7d" })).toBe("/backstage");
  });

  it("encodes a Source", () => {
    expect(backstageHref({ range: "7d", source: "a b&c" })).toBe("/backstage?source=a+b%26c");
  });
});

describe("parseBackstageSite", () => {
  it.each<[string | string[], string]>([
    ["melissa", "melissa"],
    ["matheus", "matheus"],
    [["melissa", "matheus"], "melissa"],
  ])("reads %j as %s", (param, site) => {
    expect(parseBackstageSite(param)).toBe(site);
  });

  it.each([undefined, "", "Melissa", "mel", "site:melissa", "nobody"])(
    "falls back to the Owner's Site for %j",
    (param) => {
      expect(parseBackstageSite(param)).toBe("matheus");
    },
  );
});
