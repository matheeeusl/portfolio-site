import { describe, it, expect, vi } from "vitest";
import type { ProjectView } from "@/lib/getResume";
import { clickTarget, isAnyClickTarget, melissaClickTarget, parseClickTarget } from "./clickTarget";

const { mockProjects } = vi.hoisted(() => {
  const project = (id: string, liveUrl?: string): ProjectView => ({
    id,
    title: id,
    description: "",
    technologies: [],
    githubUrl: `https://github.com/mock/${id}`,
    liveUrl,
    featured: false,
    wip: false,
  });
  // getResume already leaves hidden projects out: "secret" is one of those.
  return { mockProjects: [project("shop", "https://shop.example"), project("cli")] };
});

vi.mock("@/lib/getResume", () => ({
  getResume: () => ({ projects: mockProjects }),
}));

describe("parseClickTarget on the Owner's Site", () => {
  it.each([
    ["section:hero"],
    ["section:about"],
    ["section:experience"],
    ["section:projects"],
    ["section:skills"],
    ["section:volunteer"],
  ])("accepts %s", (key) => {
    expect(parseClickTarget("matheus", key)).toBe(key);
  });

  it("rejects an unknown section", () => {
    expect(parseClickTarget("matheus", "section:blog")).toBeNull();
  });

  it.each([
    ["contact:github"],
    ["contact:linkedin"],
    ["contact:email"],
    ["contact:email-copy"],
    ["resume:download"],
    ["site:melissa"],
  ])("accepts %s", (key) => {
    expect(parseClickTarget("matheus", key)).toBe(key);
  });

  it.each([
    ["project:shop:repo"],
    ["project:shop:live"],
    ["project:shop:details"],
    ["project:cli:repo"],
    ["project:cli:details"],
  ])("accepts %s", (key) => {
    expect(parseClickTarget("matheus", key)).toBe(key);
  });

  it.each([
    ["the live demo of a project without one", "project:cli:live"],
    ["a hidden or unknown project", "project:secret:repo"],
    ["an unknown project link", "project:shop:docs"],
    ["a project without a link", "project:shop"],
  ])("rejects %s", (_name, key) => {
    expect(parseClickTarget("matheus", key)).toBeNull();
  });

  it.each([
    ["contact:twitter"],
    ["resume:view"],
    ["section:"],
    ["foo"],
    [""],
    ["section:hero:x"],
    ["site:matheus"],
    ["site:matheus:note"],
    ["section:catalog"],
    ["contact:instagram"],
  ])(
    "rejects %j",
    (key) => {
      expect(parseClickTarget("matheus", key)).toBeNull();
    },
  );
});

describe("parseClickTarget on Melissa's Site", () => {
  it.each([
    ["section:about"],
    ["section:catalog"],
    ["section:education"],
    ["section:shelf"],
    ["section:collections"],
    ["section:contact"],
    ["contact:email"],
    ["contact:email-copy"],
    ["contact:linkedin"],
    ["contact:instagram"],
    ["site:matheus:note"],
    ["site:matheus:family"],
  ])("accepts %s", (key) => {
    expect(parseClickTarget("melissa", key)).toBe(key);
  });

  it.each([
    ["section:hero"],
    ["section:projects"],
    ["contact:github"],
    ["project:shop:repo"],
    ["resume:download"],
    ["site:melissa"],
    ["site:matheus"],
    ["site:matheus:other"],
    [""],
  ])("rejects %j, which is not on her Site", (key) => {
    expect(parseClickTarget("melissa", key)).toBeNull();
  });
});

describe("clickTarget", () => {
  it.each([
    [clickTarget.section("projects"), "section:projects"],
    [clickTarget.project("shop", "live"), "project:shop:live"],
    [clickTarget.contact("email-copy"), "contact:email-copy"],
    [clickTarget.resume(), "resume:download"],
    [clickTarget.otherSite(), "site:melissa"],
  ])("builds %s", (built, key) => {
    expect(built).toBe(key);
    expect(parseClickTarget("matheus", built)).toBe(key);
  });
});

describe("melissaClickTarget", () => {
  it.each([
    [melissaClickTarget.section("shelf"), "section:shelf"],
    [melissaClickTarget.contact("instagram"), "contact:instagram"],
    [melissaClickTarget.otherSite("note"), "site:matheus:note"],
    [melissaClickTarget.otherSite("family"), "site:matheus:family"],
  ])("builds %s", (built, key) => {
    expect(built).toBe(key);
    expect(parseClickTarget("melissa", built)).toBe(key);
  });
});

describe("isAnyClickTarget", () => {
  it.each(["section:hero", "section:shelf", "site:melissa", "site:matheus:note"])(
    "knows %s from one Site or the other",
    (key) => {
      expect(isAnyClickTarget(key)).toBe(true);
    },
  );

  it.each(["section:blog", "site:matheus", ""])("rejects %j", (key) => {
    expect(isAnyClickTarget(key)).toBe(false);
  });
});
