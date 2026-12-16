import { describe, it, expect } from "vitest";
import { recordClick } from "@/lib/analytics/recordClick";
import { recordPageView } from "@/lib/analytics/recordPageView";
import type { PageViewInput } from "@/lib/analytics/recordPageView";
import { readVisits } from "./readVisits";
import type { Range } from "./parseRange";

const desktop =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const phone =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";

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

async function view(visitId: string, path: string, now: Date) {
  const result = await recordPageView({ path, visitId, ref: null, referrer: null, userAgent: desktop, now });
  if (result.kind !== "recorded") throw new Error(`no Page View: ${result.kind}`);
}

async function click(visitId: string, target: string, now: Date) {
  const result = await recordClick({ visitId, target, userAgent: desktop, now });
  if (result.kind !== "recorded") throw new Error(`no Click: ${result.kind}`);
}

describe("readVisits", () => {
  it("is empty when nothing was recorded", async () => {
    expect(await readVisits({ range, site: "matheus" })).toEqual([]);
  });

  it("shows a Visit with its Page Views and Clicks in the order they happened", async () => {
    const id = await startVisit({ ref: "linkedin", userAgent: phone, now: at("2026-12-14T12:00:00Z") });
    await click(id, "section:projects", at("2026-12-14T12:00:05Z"));
    await view(id, "/matheus/pt-BR", at("2026-12-14T12:01:00Z"));
    await click(id, "contact:email-copy", at("2026-12-14T12:02:00Z"));

    expect(await readVisits({ range, site: "matheus" })).toEqual([
      {
        id,
        source: "linkedin",
        deviceClass: "mobile",
        startedAt: at("2026-12-14T12:00:00Z"),
        events: [
          { kind: "page-view", locale: "en", at: at("2026-12-14T12:00:00Z") },
          { kind: "click", target: "section:projects", at: at("2026-12-14T12:00:05Z") },
          { kind: "page-view", locale: "pt-BR", at: at("2026-12-14T12:01:00Z") },
          { kind: "click", target: "contact:email-copy", at: at("2026-12-14T12:02:00Z") },
        ],
      },
    ]);
  });

  it("puts a Page View before a Click at the same instant: the page loads first", async () => {
    const id = await startVisit({ now: at("2026-12-14T12:00:00Z") });
    await click(id, "section:about", at("2026-12-14T12:00:00Z"));

    const [visit] = await readVisits({ range, site: "matheus" });
    expect(visit.events.map((e) => e.kind)).toEqual(["page-view", "click"]);
  });

  it("lists the newest Visit first", async () => {
    const older = await startVisit({ now: at("2026-12-13T09:00:00Z") });
    const newer = await startVisit({ now: at("2026-12-15T09:00:00Z") });

    expect((await readVisits({ range, site: "matheus" })).map((v) => v.id)).toEqual([newer, older]);
  });

  it("only lists Visits that started in the range", async () => {
    await startVisit({ now: at("2026-12-12T23:59:59Z") });
    const inside = await startVisit({ now: at("2026-12-13T00:00:00Z") });
    await startVisit({ now: at("2026-12-16T00:00:00Z") });

    expect((await readVisits({ range, site: "matheus" })).map((v) => v.id)).toEqual([inside]);
  });

  it("filters by Source", async () => {
    const fromLinkedIn = await startVisit({ ref: "linkedin" });
    await startVisit({ referrer: "https://www.google.com/" });
    await startVisit();

    expect((await readVisits({ range, site: "matheus", source: "linkedin" })).map((v) => v.id)).toEqual([fromLinkedIn]);
    expect(await readVisits({ range, site: "matheus", source: "nowhere" })).toEqual([]);
  });
  it("lists only the chosen Site's Visits", async () => {
    const mine = await startVisit({ path: "/matheus/en" });
    const hers = await startVisit({ path: "/melissa/es" });

    expect((await readVisits({ range, site: "matheus" })).map((v) => v.id)).toEqual([mine]);
    expect((await readVisits({ range, site: "melissa" })).map((v) => v.id)).toEqual([hers]);
  });


  it("shows at most the newest 50 Visits", async () => {
    const ids: string[] = [];
    for (let minute = 0; minute < 51; minute++) {
      const time = new Date(at("2026-12-14T10:00:00Z").getTime() + minute * 60_000);
      ids.push(await startVisit({ now: time }));
    }

    const listed = (await readVisits({ range, site: "matheus" })).map((v) => v.id);
    expect(listed).toHaveLength(50);
    expect(listed[0]).toBe(ids[50]);
    expect(listed).not.toContain(ids[0]);
  });
});
