// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const { recordClick } = vi.hoisted(() => ({ recordClick: vi.fn() }));
vi.mock("@/lib/analytics/recordClick", () => ({ recordClick }));

// The session cookie is read through Auth.js; no session unless a test says so.
const { auth } = vi.hoisted(() => ({ auth: vi.fn() }));
vi.mock("@/auth", () => ({ auth }));

import { POST } from "./route";

const chrome =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

function post(body: unknown, headers: Record<string, string> = {}) {
  return new Request("https://mlaureano.com.br/api/analytics/click", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Sec-Fetch-Site": "same-origin",
      "User-Agent": chrome,
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("POST /api/analytics/click", () => {
  beforeEach(() => {
    vi.stubEnv("VERCEL_ENV", "production");
    recordClick.mockReset();
    auth.mockReset().mockResolvedValue(null);
    vi.stubEnv("OWNER_GITHUB_ID", "1234567");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("records the Click and answers 204", async () => {
    recordClick.mockResolvedValue({ kind: "recorded" });

    const response = await POST(post({ visitId: "visit-1", target: "project:shop:live" }));

    expect(response.status).toBe(204);
    expect(recordClick).toHaveBeenCalledWith({
      visitId: "visit-1",
      target: "project:shop:live",
      userAgent: chrome,
      now: expect.any(Date),
    });
  });

  it.each([
    ["a bot", { kind: "bot" }],
    ["a capped Click", { kind: "capped" }],
  ])("answers 204 for %s", async (_name, result) => {
    recordClick.mockResolvedValue(result);

    expect((await POST(post({ visitId: "visit-1", target: "section:about" }))).status).toBe(204);
  });

  it("answers 400 with the reason when the Click is rejected", async () => {
    recordClick.mockResolvedValue({ kind: "rejected", reason: "unknown-visit" });

    const response = await POST(post({ visitId: "old", target: "section:about" }));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "unknown-visit" });
  });

  it.each([
    ["a missing visitId", { target: "section:about" }],
    ["a missing target", { visitId: "visit-1" }],
    ["a non-string visitId", { visitId: 1, target: "section:about" }],
    ["a non-string target", { visitId: "visit-1", target: ["section:about"] }],
    ["an array", ["visit-1", "section:about"]],
  ])("answers 400 to %s without recording", async (_name, body) => {
    const response = await POST(post(body));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "invalid-body" });
    expect(recordClick).not.toHaveBeenCalled();
  });

  describe("goes through the shared checks", () => {
    it("records nothing outside production", async () => {
      vi.stubEnv("VERCEL_ENV", "preview");

      expect((await POST(post({ visitId: "visit-1", target: "section:about" }))).status).toBe(204);
      expect(recordClick).not.toHaveBeenCalled();
    });

    it("refuses other sites", async () => {
      const response = await POST(
        post({ visitId: "visit-1", target: "section:about" }, { "Sec-Fetch-Site": "cross-site" }),
      );

      expect(response.status).toBe(403);
    });
  });
  describe("leaves out the Owner's own Clicks", () => {
    beforeEach(() => {
      recordClick.mockResolvedValue({ kind: "capped" });
    });

    it("answers 204 without recording when the request carries the Owner's session", async () => {
      auth.mockResolvedValue({ user: { githubId: "1234567" } });

      const response = await POST(post({ visitId: "visit-1", target: "section:about" }));

      expect(response.status).toBe(204);
      expect(recordClick).not.toHaveBeenCalled();
    });

    it.each([
      ["no session", null],
      ["another account's session", { user: { githubId: "7654321" } }],
    ])("records with %s", async (_name, session) => {
      auth.mockResolvedValue(session);

      await POST(post({ visitId: "visit-1", target: "section:about" }));

      expect(recordClick).toHaveBeenCalledOnce();
    });

    it("records as usual, and logs, when the session can't be read", async () => {
      const error = new Error("MissingSecret");
      auth.mockRejectedValue(error);
      const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

      await POST(post({ visitId: "visit-1", target: "section:about" }));

      expect(recordClick).toHaveBeenCalledOnce();
      expect(consoleError).toHaveBeenCalledWith(expect.any(String), error);
      consoleError.mockRestore();
    });
  });
});
