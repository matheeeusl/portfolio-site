import { describe, it, expect, vi } from "vitest";
import type { ProjectView } from "@/lib/getResume";
import { recordClick } from "@/lib/analytics/recordClick";
import { recordPageView } from "@/lib/analytics/recordPageView";
import type { PageViewInput } from "@/lib/analytics/recordPageView";
import { readDashboard } from "./readDashboard";
import type { Range } from "./parseRange";

// Controlled projects, so project Click Targets don't depend on the real resume.
const { mockProjects } = vi.hoisted(() => {
  const project = (id: string): ProjectView => ({
    id,
    title: id,
    description: "",
    technologies: [],
    githubUrl: `https://github.com/mock/${id}`,
    liveUrl: `https://${id}.example`,
    featured: false,
    wip: false,
  });
  return { mockProjects: [project("shop")] };
});

vi.mock("@/lib/getResume", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/getResume")>();
  return {
    ...actual,
    getResume: (...args: Parameters<typeof actual.getResume>) => ({
      ...actual.getResume(...args),
      projects: mockProjects,
    }),
  };
});

const desktop =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const phone =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";
const bot = "Googlebot/2.1 (+http://www.google.com/bot.html)";

/** 13–15 Dec 2026, as parseRange would give it (end exclusive). */
const range: Range = {
  key: "7d",
  start: new Date("2026-12-13T00:00:00Z"),
  end: new Date("2026-12-16T00:00:00Z"),
};

const at = (iso: string) => new Date(iso);

/** Starts a Visit the real way, by its first Page View. */
async function startVisit(overrides: Partial<PageViewInput> = {}): Promise<string> {
  const result = await recordPageView({
    path: "/en",
    ref: null,
    referrer: null,
    userAgent: desktop,
    now: at("2026-12-14T12:00:00Z"),
    ...overrides,
  });
  if (result.kind !== "recorded") throw new Error(`no Visit: ${result.kind}`);
  return result.visitId;
}

async function view(visitId: string, now: Date, path = "/en") {
  const result = await recordPageView({ path, visitId, ref: null, referrer: null, userAgent: desktop, now });
  if (result.kind !== "recorded") throw new Error(`no Page View: ${result.kind}`);
}

async function click(visitId: string, target: string, now: Date) {
  const result = await recordClick({ visitId, target, userAgent: desktop, now });
  if (result.kind !== "recorded") throw new Error(`no Click: ${result.kind}`);
}

describe("readDashboard", () => {
  it("is all zeros and empty lists when nothing was recorded", async () => {
    expect(await readDashboard(range)).toEqual({
      pageViewsPerDay: [
        { day: "2026-12-13", count: 0 },
        { day: "2026-12-14", count: 0 },
        { day: "2026-12-15", count: 0 },
      ],
      pageViewsPerLocale: [],
      pageViewsPerDeviceClass: [],
      sources: [],
      clicks: [],
      botViews: 0,
    });
  });

  describe("Page Views per day", () => {
    it("counts each UTC day of the range, days without any as 0", async () => {
      const a = await startVisit({ now: at("2026-12-13T00:00:00Z") });
      await view(a, at("2026-12-13T23:59:59Z"));
      await startVisit({ now: at("2026-12-15T08:00:00Z") });

      expect((await readDashboard(range)).pageViewsPerDay).toEqual([
        { day: "2026-12-13", count: 2 },
        { day: "2026-12-14", count: 0 },
        { day: "2026-12-15", count: 1 },
      ]);
    });

    it("leaves out Page Views before the range and at its end", async () => {
      await startVisit({ now: at("2026-12-12T23:59:59Z") });
      await startVisit({ now: at("2026-12-16T00:00:00Z") });

      const dashboard = await readDashboard(range);
      expect(dashboard.pageViewsPerDay.map((d) => d.count)).toEqual([0, 0, 0]);
      expect(dashboard.pageViewsPerLocale).toEqual([]);
    });
  });

  it("counts Page Views per locale, most first", async () => {
    const a = await startVisit({ path: "/pt-BR" });
    await view(a, at("2026-12-14T12:01:00Z"), "/pt-BR");
    await view(a, at("2026-12-14T12:02:00Z"), "/en");

    expect((await readDashboard(range)).pageViewsPerLocale).toEqual([
      { key: "pt-BR", count: 2 },
      { key: "en", count: 1 },
    ]);
  });

  it("counts Page Views per Device Class of their Visit", async () => {
    const a = await startVisit({ userAgent: phone });
    await view(a, at("2026-12-14T12:01:00Z"));
    await startVisit({ userAgent: desktop });

    expect((await readDashboard(range)).pageViewsPerDeviceClass).toEqual([
      { key: "mobile", count: 2 },
      { key: "desktop", count: 1 },
    ]);
  });

  describe("Sources", () => {
    it("counts Visits started in the range per Source, and how many clicked anything", async () => {
      const a = await startVisit({ ref: "linkedin" });
      await click(a, "section:projects", at("2026-12-14T12:01:00Z"));
      await click(a, "contact:email-copy", at("2026-12-14T12:02:00Z"));
      await startVisit({ ref: "linkedin" });
      await startVisit({ referrer: "https://www.google.com/" });
      // Started before the range: not counted, even with a Click inside it.
      const early = await startVisit({ ref: "linkedin", now: at("2026-12-12T20:00:00Z") });
      await click(early, "section:about", at("2026-12-13T01:00:00Z"));

      expect((await readDashboard(range)).sources).toEqual([
        { source: "linkedin", visits: 2, visitsWithClick: 1 },
        { source: "google.com", visits: 1, visitsWithClick: 0 },
      ]);
    });

    it("breaks ties by Source name, so the order is stable", async () => {
      await startVisit({ ref: "x" });
      await startVisit({ ref: "github" });
      await startVisit();

      expect((await readDashboard(range)).sources.map((s) => s.source)).toEqual([
        "direct",
        "github",
        "x",
      ]);
    });
  });

  describe("Clicks", () => {
    it("counts Clicks per Click Target, grouped as sections, projects, contact and resume", async () => {
      const a = await startVisit();
      const t = (minute: number) => at(`2026-12-14T12:${String(minute).padStart(2, "0")}:00Z`);
      await click(a, "resume:download", t(1));
      await click(a, "contact:linkedin", t(2));
      await click(a, "project:shop:live", t(3));
      await click(a, "project:shop:repo", t(4));
      await click(a, "project:shop:repo", t(5));
      await click(a, "section:about", t(6));

      expect((await readDashboard(range)).clicks).toEqual([
        { group: "section", targets: [{ key: "section:about", count: 1 }] },
        {
          group: "project",
          targets: [
            { key: "project:shop:repo", count: 2 },
            { key: "project:shop:live", count: 1 },
          ],
        },
        { group: "contact", targets: [{ key: "contact:linkedin", count: 1 }] },
        { group: "resume", targets: [{ key: "resume:download", count: 1 }] },
      ]);
    });

    it("leaves out Clicks outside the range", async () => {
      const a = await startVisit({ now: at("2026-12-15T23:00:00Z") });
      await click(a, "section:about", at("2026-12-16T00:30:00Z"));

      expect((await readDashboard(range)).clicks).toEqual([]);
    });
  });

  it("sums the Bot Views of the days in the range", async () => {
    for (const iso of [
      "2026-12-12T10:00:00Z", // before the range
      "2026-12-13T10:00:00Z",
      "2026-12-15T10:00:00Z",
      "2026-12-15T11:00:00Z",
      "2026-12-16T10:00:00Z", // after the range
    ]) {
      await recordPageView({ path: "/en", ref: null, referrer: null, userAgent: bot, now: at(iso) });
    }

    expect((await readDashboard(range)).botViews).toBe(3);
  });
});
