import { describe, it, expect } from "vitest";
import { db } from "@/lib/db";
import { recordPageView } from "./recordPageView";
import type { PageViewInput } from "./recordPageView";

const chrome =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const now = new Date("2026-12-14T12:00:00Z");

function view(overrides: Partial<PageViewInput> = {}): PageViewInput {
  return { path: "/matheus/en", ref: null, referrer: null, userAgent: chrome, now, ...overrides };
}

describe("recordPageView", () => {
  it.each([
    ["/"],
    ["/en"],
    ["/pt-BR"],
    ["/matheus"],
    ["/matheus/fr"],
    ["/matheus/EN"],
    ["/Matheus/en"],
    ["/matheus/en/projects"],
    ["/melissa"],
    ["/melissa/fr"],
    ["/Melissa/es"],
    ["/melissa/es/x"],
    ["/fr"],
    ["matheus/en"],
    [""],
  ])(
    "rejects %j, which is not a locale page of a Site",
    async (path) => {
      expect(await recordPageView(view({ path }))).toEqual({
        kind: "rejected",
        reason: "not-a-locale-page",
      });
    },
  );

  it("starts a Visit on the first Page View of a page load", async () => {
    const result = await recordPageView(view());

    expect(result).toEqual({ kind: "recorded", visitId: expect.any(String) });
  });

  it("rejects a Visit id the server never gave out", async () => {
    expect(await recordPageView(view({ visitId: "made-up" }))).toEqual({
      kind: "rejected",
      reason: "unknown-visit",
    });
  });

  it("rejects a Visit that started 24 hours or more ago", async () => {
    const first = await recordPageView(view());
    if (first.kind !== "recorded") throw new Error("first view was not recorded");
    const aDayLater = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    expect(await recordPageView(view({ visitId: first.visitId, now: aDayLater }))).toEqual({
      kind: "rejected",
      reason: "unknown-visit",
    });
  });

  it("records a locale switch on the same Site in the same Visit", async () => {
    const first = await recordPageView(view({ path: "/melissa/pt-BR" }));
    if (first.kind !== "recorded") throw new Error("first view was not recorded");

    expect(await recordPageView(view({ path: "/melissa/es", visitId: first.visitId }))).toEqual({
      kind: "recorded",
      visitId: first.visitId,
    });
  });

  it("rejects a Page View on another Site than its Visit's", async () => {
    const first = await recordPageView(view({ path: "/matheus/en" }));
    if (first.kind !== "recorded") throw new Error("first view was not recorded");

    expect(await recordPageView(view({ path: "/melissa/en", visitId: first.visitId }))).toEqual({
      kind: "rejected",
      reason: "other-site",
    });
    expect(await db.pageView.count()).toBe(1);
  });

  it("records up to 10 Page Views in a Visit, then drops the rest", async () => {
    const first = await recordPageView(view());
    if (first.kind !== "recorded") throw new Error("first view was not recorded");
    const { visitId } = first;

    for (let n = 2; n <= 10; n++) {
      expect(await recordPageView(view({ visitId }))).toEqual({ kind: "recorded", visitId });
    }
    expect(await recordPageView(view({ visitId }))).toEqual({ kind: "capped" });
  });

  describe("the daily cap of 5,000 new Visits", () => {
    // Arranged directly in the database: 5,000 calls would make the test slow.
    async function seedVisits(count: number, startedAt: Date) {
      await db.visit.createMany({
        data: Array.from({ length: count }, () => ({
          site: "matheus",
          source: "direct",
          deviceClass: "desktop",
          startedAt,
        })),
      });
    }

    it("stops starting Visits once 5,000 started that UTC day", async () => {
      await seedVisits(5000, new Date("2026-12-14T00:00:00Z"));

      expect(await recordPageView(view())).toEqual({ kind: "capped" });
    });

    it("does not count Visits from the previous UTC day", async () => {
      await seedVisits(5000, new Date("2026-12-13T23:59:59Z"));

      expect(await recordPageView(view())).toEqual({
        kind: "recorded",
        visitId: expect.any(String),
      });
    });
  });

  describe("what a Visit keeps", () => {
    const iPhone =
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";

    // Read directly: nothing reads Visits until Backstage (spec 3).
    async function storedVisit(input: PageViewInput) {
      const result = await recordPageView(input);
      if (result.kind !== "recorded") throw new Error(`not recorded: ${result.kind}`);
      return db.visit.findUniqueOrThrow({
        where: { id: result.visitId },
        select: { site: true, source: true, deviceClass: true, startedAt: true },
      });
    }

    it("keeps the Source, Device Class and start time", async () => {
      expect(
        await storedVisit(view({ ref: "linkedin-post", referrer: "https://www.linkedin.com/", userAgent: iPhone })),
      ).toEqual({ site: "matheus", source: "linkedin-post", deviceClass: "mobile", startedAt: now });
    });

    it.each([
      ["/matheus/pt-BR", "matheus"],
      ["/melissa/pt-BR", "melissa"],
      ["/melissa/es", "melissa"],
    ])("keeps the Site of the first page, %s → %s", async (path, site) => {
      expect(await storedVisit(view({ path }))).toMatchObject({ site });
    });

    it.each([
      ["/melissa/en", "https://mlaureano.com.br/matheus/pt-BR", "site:matheus"],
      ["/matheus/en", "https://www.mlaureano.com.br/melissa/es", "site:melissa"],
    ])("on %s, counts a referral from the other Site (%s) as that Site", async (path, referrer, source) => {
      expect(await storedVisit(view({ path, referrer }))).toMatchObject({ source });
    });

    it("counts a referral from the same Site as direct", async () => {
      expect(
        await storedVisit(view({ path: "/melissa/en", referrer: "https://mlaureano.com.br/melissa/pt-BR" })),
      ).toMatchObject({ source: "direct" });
    });

    it("counts a referral from the site itself as direct", async () => {
      expect(await storedVisit(view({ referrer: "https://mlaureano.com.br/pt-BR" }))).toMatchObject({
        source: "direct",
      });
    });
  });

  describe("bots", () => {
    const googlebot =
      "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

    // Read directly: nothing reads Bot Views until Backstage (spec 3).
    async function botViewsOn(day: string) {
      const row = await db.botViewDay.findUnique({ where: { day: new Date(day) } });
      return row?.count ?? 0;
    }

    it("counts a bot's view as a Bot View of that UTC day, not a Page View", async () => {
      expect(await recordPageView(view({ userAgent: googlebot }))).toEqual({ kind: "bot" });
      expect(await recordPageView(view({ userAgent: null }))).toEqual({ kind: "bot" });

      expect(await botViewsOn("2026-12-14")).toBe(2);
      expect(await db.visit.count()).toBe(0);
    });

    it("counts each UTC day separately", async () => {
      await recordPageView(view({ userAgent: googlebot, now: new Date("2026-12-13T23:59:59Z") }));
      await recordPageView(view({ userAgent: googlebot, now: new Date("2026-12-14T00:00:00Z") }));

      expect(await botViewsOn("2026-12-13")).toBe(1);
      expect(await botViewsOn("2026-12-14")).toBe(1);
    });
  });

  it("adds later Page Views to the same Visit", async () => {
    const first = await recordPageView(view({ path: "/matheus/en" }));
    if (first.kind !== "recorded") throw new Error("first view was not recorded");

    const second = await recordPageView(view({ path: "/matheus/pt-BR", visitId: first.visitId }));

    expect(second).toEqual({ kind: "recorded", visitId: first.visitId });
  });
});
