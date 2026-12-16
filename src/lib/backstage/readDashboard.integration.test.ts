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

/** 13–15 Dec 2026 in Brasília, as parseRange would give it (end exclusive): 03:00 UTC to 03:00 UTC. */
const range: Range = {
  key: "7d",
  start: new Date("2026-12-13T03:00:00Z"),
  end: new Date("2026-12-16T03:00:00Z"),
};

const at = (iso: string) => new Date(iso);

/** Starts a Visit the real way, by its first Page View. */
async function startVisit(overrides: Partial<PageViewInput> = {}): Promise<string> {
  const result = await recordPageView({
    path: "/matheus/en",
    ref: null,
    referrer: null,
    userAgent: desktop,
    now: at("2026-12-14T12:00:00Z"),
    ...overrides,
  });
  if (result.kind !== "recorded") throw new Error(`no Visit: ${result.kind}`);
  return result.visitId;
}

async function view(visitId: string, now: Date, path = "/matheus/en") {
  const result = await recordPageView({ path, visitId, ref: null, referrer: null, userAgent: desktop, now });
  if (result.kind !== "recorded") throw new Error(`no Page View: ${result.kind}`);
}

async function click(visitId: string, target: string, now: Date) {
  const result = await recordClick({ visitId, target, userAgent: desktop, now });
  if (result.kind !== "recorded") throw new Error(`no Click: ${result.kind}`);
}

const t = (minute: number) => at(`2026-12-14T12:${String(minute).padStart(2, "0")}:00Z`);

describe("readDashboard", () => {
  it("is all zeros and empty lists when nothing was recorded", async () => {
    expect(await readDashboard({ range, site: "matheus" })).toEqual({
      visitsPerDay: [
        { day: "2026-12-13", visits: 0, engaged: 0 },
        { day: "2026-12-14", visits: 0, engaged: 0 },
        { day: "2026-12-15", visits: 0, engaged: 0 },
      ],
      sources: [],
      clicks: [],
      pageViewsPerLocale: [],
      visitsPerDeviceClass: [],
      botViews: 0,
      lastVisitAt: null,
    });
  });

  describe("Visits per day", () => {
    it("counts Visits on the Brasília day they started, days without any as 0", async () => {
      await startVisit({ now: at("2026-12-13T03:00:00Z") }); // 13 Dec 00:00 Brasília
      await startVisit({ now: at("2026-12-14T01:00:00Z") }); // 13 Dec 22:00 Brasília
      await startVisit({ now: at("2026-12-16T02:59:59Z") }); // 15 Dec 23:59 Brasília

      expect((await readDashboard({ range, site: "matheus" })).visitsPerDay).toEqual([
        { day: "2026-12-13", visits: 2, engaged: 0 },
        { day: "2026-12-14", visits: 0, engaged: 0 },
        { day: "2026-12-15", visits: 1, engaged: 0 },
      ]);
    });

    it("leaves out Visits before the range and at its end", async () => {
      await startVisit({ now: at("2026-12-13T02:59:59Z") });
      await startVisit({ now: at("2026-12-16T03:00:00Z") });

      const dashboard = await readDashboard({ range, site: "matheus" });
      expect(dashboard.visitsPerDay.map((d) => d.visits)).toEqual([0, 0, 0]);
      expect(dashboard.pageViewsPerLocale).toEqual([]);
      expect(dashboard.visitsPerDeviceClass).toEqual([]);
    });

    it("counts a Visit as Engaged for a Click on anything but a section link", async () => {
      const sectionsOnly = await startVisit();
      await click(sectionsOnly, "section:projects", t(1));
      await click(sectionsOnly, "section:about", t(2));
      const contact = await startVisit();
      await click(contact, "section:projects", t(3));
      await click(contact, "contact:email-copy", t(4));
      const project = await startVisit();
      await click(project, "project:shop:repo", t(5));
      const resume = await startVisit();
      await click(resume, "resume:download", t(6));

      expect((await readDashboard({ range, site: "matheus" })).visitsPerDay[1]).toEqual({ day: "2026-12-14", visits: 4, engaged: 3 });
    });
  });

  describe("Sources", () => {
    it("counts Visits started in the range per Source, and how many were Engaged", async () => {
      const a = await startVisit({ ref: "linkedin" });
      await click(a, "section:projects", t(1));
      await click(a, "contact:email-copy", t(2));
      const b = await startVisit({ ref: "linkedin" });
      await click(b, "section:about", t(3));
      await startVisit({ referrer: "https://www.google.com/" });
      // Started before the range: not counted, even with a Click inside it.
      const early = await startVisit({ ref: "linkedin", now: at("2026-12-13T02:00:00Z") });
      await click(early, "contact:linkedin", at("2026-12-13T04:00:00Z"));

      expect((await readDashboard({ range, site: "matheus" })).sources).toEqual([
        { source: "linkedin", visits: 2, engaged: 1 },
        { source: "google.com", visits: 1, engaged: 0 },
      ]);
    });

    it("breaks ties by Source name, so the order is stable", async () => {
      await startVisit({ ref: "x" });
      await startVisit({ ref: "github" });
      await startVisit();

      expect((await readDashboard({ range, site: "matheus" })).sources.map((s) => s.source)).toEqual(["direct", "github", "x"]);
    });

    it("lists every Source even when filtered by one, so the filter can switch", async () => {
      await startVisit({ ref: "linkedin" });
      await startVisit();

      expect((await readDashboard({ range, site: "matheus", source: "linkedin" })).sources.map((s) => s.source)).toEqual(["direct", "linkedin"]);
    });
  });

  describe("Clicks", () => {
    it("counts Clicks per Click Target, grouped as projects, contact, resume and sections", async () => {
      const a = await startVisit();
      await click(a, "section:about", t(1));
      await click(a, "resume:download", t(2));
      await click(a, "contact:linkedin", t(3));
      await click(a, "project:shop:live", t(4));
      await click(a, "project:shop:repo", t(5));
      await click(a, "project:shop:repo", t(6));

      expect((await readDashboard({ range, site: "matheus" })).clicks).toEqual([
        {
          group: "project",
          targets: [
            { key: "project:shop:repo", count: 2 },
            { key: "project:shop:live", count: 1 },
          ],
        },
        { group: "contact", targets: [{ key: "contact:linkedin", count: 1 }] },
        { group: "resume", targets: [{ key: "resume:download", count: 1 }] },
        { group: "section", targets: [{ key: "section:about", count: 1 }] },
      ]);
    });

    it("leaves out Clicks outside the range", async () => {
      const a = await startVisit({ now: at("2026-12-16T02:00:00Z") });
      await click(a, "section:about", at("2026-12-16T03:30:00Z"));

      expect((await readDashboard({ range, site: "matheus" })).clicks).toEqual([]);
    });
  });

  it("counts Page Views per locale, most first", async () => {
    const a = await startVisit({ path: "/matheus/pt-BR" });
    await view(a, t(1), "/matheus/pt-BR");
    await view(a, t(2), "/matheus/en");

    expect((await readDashboard({ range, site: "matheus" })).pageViewsPerLocale).toEqual([
      { key: "pt-BR", count: 2 },
      { key: "en", count: 1 },
    ]);
  });

  it("counts Visits per Device Class, however many Page Views they had", async () => {
    const a = await startVisit({ userAgent: phone });
    await view(a, t(1));
    await view(a, t(2));
    await startVisit({ userAgent: desktop });
    await startVisit({ userAgent: desktop });

    expect((await readDashboard({ range, site: "matheus" })).visitsPerDeviceClass).toEqual([
      { key: "desktop", count: 2 },
      { key: "mobile", count: 1 },
    ]);
  });

  it("follows a Source filter everywhere but the Sources and Bot Views", async () => {
    const fromLinkedin = await startVisit({ ref: "linkedin", userAgent: phone, path: "/matheus/pt-BR" });
    await click(fromLinkedin, "contact:email", t(1));
    const direct = await startVisit({ path: "/matheus/en" });
    await click(direct, "resume:download", t(2));
    await recordPageView({ path: "/matheus/en", ref: null, referrer: null, userAgent: bot, now: t(3) });

    const dashboard = await readDashboard({ range, site: "matheus", source: "linkedin" });
    expect(dashboard.visitsPerDay[1]).toEqual({ day: "2026-12-14", visits: 1, engaged: 1 });
    expect(dashboard.clicks).toEqual([{ group: "contact", targets: [{ key: "contact:email", count: 1 }] }]);
    expect(dashboard.pageViewsPerLocale).toEqual([{ key: "pt-BR", count: 1 }]);
    expect(dashboard.visitsPerDeviceClass).toEqual([{ key: "mobile", count: 1 }]);
    expect(dashboard.sources).toHaveLength(2);
    expect(dashboard.botViews).toBe(1);
  });

  describe("the last Visit", () => {
    it("is found even when it started before the range", async () => {
      await startVisit({ now: at("2026-12-01T10:00:00Z") });
      await startVisit({ now: at("2026-11-20T10:00:00Z") });

      expect((await readDashboard({ range, site: "matheus" })).lastVisitAt).toEqual(at("2026-12-01T10:00:00Z"));
    });

    it("is the newest one, even past the range's end", async () => {
      await startVisit({ now: at("2026-12-14T10:00:00Z") });
      await startVisit({ now: at("2026-12-17T10:00:00Z") });

      expect((await readDashboard({ range, site: "matheus" })).lastVisitAt).toEqual(at("2026-12-17T10:00:00Z"));
    });

    it("follows the Source filter", async () => {
      await startVisit({ ref: "linkedin", now: at("2026-12-10T10:00:00Z") });
      await startVisit({ now: at("2026-12-14T10:00:00Z") });

      expect((await readDashboard({ range, site: "matheus", source: "linkedin" })).lastVisitAt).toEqual(at("2026-12-10T10:00:00Z"));
      expect((await readDashboard({ range, site: "matheus", source: "github" })).lastVisitAt).toBeNull();
    });
  });

  describe("the Site", () => {
    it("counts only the chosen Site's Visits, Page Views and Clicks", async () => {
      const mine = await startVisit({ path: "/matheus/en" });
      await click(mine, "contact:github", t(1));
      const hers = await startVisit({ path: "/melissa/es", referrer: "https://mlaureano.com.br/matheus/en" });
      await click(hers, "contact:instagram", t(2));
      await click(hers, "site:matheus:note", t(3));

      const melissa = await readDashboard({ range, site: "melissa" });
      expect(melissa.visitsPerDay[1]).toEqual({ day: "2026-12-14", visits: 1, engaged: 1 });
      expect(melissa.sources).toEqual([{ source: "site:matheus", visits: 1, engaged: 1 }]);
      expect(melissa.clicks).toEqual([
        { group: "contact", targets: [{ key: "contact:instagram", count: 1 }] },
        { group: "site", targets: [{ key: "site:matheus:note", count: 1 }] },
      ]);
      expect(melissa.pageViewsPerLocale).toEqual([{ key: "es", count: 1 }]);
      expect(melissa.visitsPerDeviceClass).toEqual([{ key: "desktop", count: 1 }]);

      const matheus = await readDashboard({ range, site: "matheus" });
      expect(matheus.sources).toEqual([{ source: "direct", visits: 1, engaged: 1 }]);
      expect(matheus.clicks).toEqual([{ group: "contact", targets: [{ key: "contact:github", count: 1 }] }]);
      expect(matheus.pageViewsPerLocale).toEqual([{ key: "en", count: 1 }]);
    });

    it("gives the chosen Site's last Visit", async () => {
      await startVisit({ path: "/matheus/en", now: at("2026-12-14T10:00:00Z") });
      await startVisit({ path: "/melissa/pt-BR", now: at("2026-12-10T10:00:00Z") });

      expect((await readDashboard({ range, site: "melissa" })).lastVisitAt).toEqual(at("2026-12-10T10:00:00Z"));
      expect((await readDashboard({ range, site: "matheus" })).lastVisitAt).toEqual(at("2026-12-14T10:00:00Z"));
    });

    it("shows a Visit from the other Site as a Source row on the Site it went to", async () => {
      await startVisit({ path: "/matheus/pt-BR", referrer: "https://mlaureano.com.br/melissa/pt-BR" });

      expect((await readDashboard({ range, site: "matheus" })).sources).toEqual([
        { source: "site:melissa", visits: 1, engaged: 0 },
      ]);
      expect((await readDashboard({ range, site: "melissa" })).sources).toEqual([]);
    });

    it("counts Bot Views for the whole domain, whatever the Site", async () => {
      await recordPageView({ path: "/melissa/es", ref: null, referrer: null, userAgent: bot, now: t(1) });
      await recordPageView({ path: "/matheus/en", ref: null, referrer: null, userAgent: bot, now: t(2) });

      expect((await readDashboard({ range, site: "matheus" })).botViews).toBe(2);
      expect((await readDashboard({ range, site: "melissa" })).botViews).toBe(2);
    });
  });

  it("sums the Bot Views of the stored days in the range", async () => {
    for (const iso of [
      "2026-12-12T10:00:00Z", // before the range
      "2026-12-13T10:00:00Z",
      "2026-12-15T10:00:00Z",
      "2026-12-15T11:00:00Z",
      "2026-12-16T10:00:00Z", // after the range
    ]) {
      await recordPageView({ path: "/matheus/en", ref: null, referrer: null, userAgent: bot, now: at(iso) });
    }

    expect((await readDashboard({ range, site: "matheus" })).botViews).toBe(3);
  });
});
