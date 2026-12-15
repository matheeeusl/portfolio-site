import { describe, it, expect } from "vitest";
import { backstageHref } from "./backstageHref";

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

  it("encodes a Source", () => {
    expect(backstageHref({ range: "7d", source: "a b&c" })).toBe("/backstage?source=a+b%26c");
  });
});
