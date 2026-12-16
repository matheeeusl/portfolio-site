import { describe, it, expect } from "vitest";
import { db } from "@/lib/db";
import { recordClick } from "./recordClick";
import type { ClickInput } from "./recordClick";
import { recordPageView } from "./recordPageView";

const chrome =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const now = new Date("2026-12-14T12:00:00Z");

/** A Visit started the real way, by its first Page View. */
async function startVisit(path = "/matheus/en"): Promise<string> {
  const result = await recordPageView({ path, ref: null, referrer: null, userAgent: chrome, now });
  if (result.kind !== "recorded") throw new Error(`no Visit: ${result.kind}`);
  return result.visitId;
}

function click(visitId: string, overrides: Partial<ClickInput> = {}): ClickInput {
  return { visitId, target: "section:projects", userAgent: chrome, now, ...overrides };
}

describe("recordClick", () => {
  it("rejects a target the site doesn't have", async () => {
    const visitId = await startVisit();

    expect(await recordClick(click(visitId, { target: "section:blog" }))).toEqual({
      kind: "rejected",
      reason: "unknown-target",
    });
  });

  it.each([
    ["the Owner's", "/matheus/en", "section:catalog"],
    ["the Owner's", "/matheus/en", "site:matheus:note"],
    ["Melissa's", "/melissa/pt-BR", "section:projects"],
    ["Melissa's", "/melissa/pt-BR", "site:melissa"],
  ])("rejects, on %s Site, a target only the other Site has (%s, %s)", async (_name, path, target) => {
    const visitId = await startVisit(path);

    expect(await recordClick(click(visitId, { target }))).toEqual({
      kind: "rejected",
      reason: "unknown-target",
    });
    expect(await db.click.count()).toBe(0);
  });

  it.each([
    ["/matheus/en", "site:melissa"],
    ["/melissa/es", "site:matheus:family"],
    ["/melissa/es", "contact:instagram"],
  ])("records, on %s, its own target %s", async (path, target) => {
    const visitId = await startVisit(path);

    expect(await recordClick(click(visitId, { target }))).toEqual({ kind: "recorded" });
  });

  it("rejects a Visit id the server never gave out", async () => {
    expect(await recordClick(click("made-up"))).toEqual({ kind: "rejected", reason: "unknown-visit" });
  });

  it("rejects a Visit that started 24 hours or more ago", async () => {
    const visitId = await startVisit();
    const aDayLater = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    expect(await recordClick(click(visitId, { now: aDayLater }))).toEqual({
      kind: "rejected",
      reason: "unknown-visit",
    });
  });

  it("records up to 50 Clicks in a Visit, then drops the rest", async () => {
    const visitId = await startVisit();

    for (let n = 1; n <= 50; n++) {
      expect(await recordClick(click(visitId))).toEqual({ kind: "recorded" });
    }
    expect(await recordClick(click(visitId))).toEqual({ kind: "capped" });
  });

  it("drops a bot's Click without storing anything", async () => {
    const visitId = await startVisit();

    expect(await recordClick(click(visitId, { userAgent: "Googlebot/2.1" }))).toEqual({ kind: "bot" });
    expect(await db.click.count()).toBe(0);
  });

  it("records a Click in its Visit", async () => {
    const visitId = await startVisit();

    expect(await recordClick(click(visitId, { target: "contact:email-copy" }))).toEqual({
      kind: "recorded",
    });

    // Read directly: nothing reads Clicks until Backstage (spec 3).
    expect(
      await db.click.findMany({ where: { visitId }, select: { target: true, createdAt: true } }),
    ).toEqual([{ target: "contact:email-copy", createdAt: now }]);
  });
});
