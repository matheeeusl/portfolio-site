import { describe, it, expect, vi } from "vitest";
import type { ProjectView } from "@/lib/getResume";
import { clickTarget, parseClickTarget } from "./clickTarget";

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

describe("parseClickTarget", () => {
  it.each([
    ["section:hero"],
    ["section:about"],
    ["section:experience"],
    ["section:projects"],
    ["section:skills"],
    ["section:volunteer"],
  ])("accepts %s", (key) => {
    expect(parseClickTarget(key)).toBe(key);
  });

  it("rejects an unknown section", () => {
    expect(parseClickTarget("section:blog")).toBeNull();
  });

  it.each([
    ["contact:github"],
    ["contact:linkedin"],
    ["contact:email"],
    ["contact:email-copy"],
    ["resume:download"],
  ])("accepts %s", (key) => {
    expect(parseClickTarget(key)).toBe(key);
  });

  it.each([
    ["project:shop:repo"],
    ["project:shop:live"],
    ["project:shop:details"],
    ["project:cli:repo"],
    ["project:cli:details"],
  ])("accepts %s", (key) => {
    expect(parseClickTarget(key)).toBe(key);
  });

  it.each([
    ["the live demo of a project without one", "project:cli:live"],
    ["a hidden or unknown project", "project:secret:repo"],
    ["an unknown project link", "project:shop:docs"],
    ["a project without a link", "project:shop"],
  ])("rejects %s", (_name, key) => {
    expect(parseClickTarget(key)).toBeNull();
  });

  it.each([["contact:twitter"], ["resume:view"], ["section:"], ["foo"], [""], ["section:hero:x"]])(
    "rejects %j",
    (key) => {
      expect(parseClickTarget(key)).toBeNull();
    },
  );

});

describe("clickTarget", () => {
  it.each([
    [clickTarget.section("projects"), "section:projects"],
    [clickTarget.project("shop", "live"), "project:shop:live"],
    [clickTarget.contact("email-copy"), "contact:email-copy"],
    [clickTarget.resume(), "resume:download"],
  ])("builds %s", (built, key) => {
    expect(built).toBe(key);
    expect(parseClickTarget(built)).toBe(key);
  });
});
