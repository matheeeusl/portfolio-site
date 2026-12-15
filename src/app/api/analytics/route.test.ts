// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const { recordPageView } = vi.hoisted(() => ({ recordPageView: vi.fn() }));
vi.mock("@/lib/analytics/recordPageView", () => ({ recordPageView }));

// The session cookie is read through Auth.js; no session unless a test says so.
const { auth } = vi.hoisted(() => ({ auth: vi.fn() }));
vi.mock("@/auth", () => ({ auth }));

import { POST } from "./route";

const chrome =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

function post(body: unknown, headers: Record<string, string> = {}) {
  return new Request("https://mlaureano.com.br/api/analytics", {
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

describe("POST /api/analytics", () => {
  beforeEach(() => {
    vi.stubEnv("VERCEL_ENV", "production");
    recordPageView.mockReset();
    auth.mockReset().mockResolvedValue(null);
    vi.stubEnv("OWNER_GITHUB_ID", "1234567");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each([["preview"], ["development"], [""]])(
    "records nothing and answers 204 when VERCEL_ENV is %j",
    async (env) => {
      vi.stubEnv("VERCEL_ENV", env);

      const response = await POST(post({ path: "/en" }));

      expect(response.status).toBe(204);
      expect(recordPageView).not.toHaveBeenCalled();
    },
  );

  it("answers 503 and logs when recording fails", async () => {
    const error = new Error("database is down");
    recordPageView.mockRejectedValue(error);
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await POST(post({ path: "/en" }));

    expect(response.status).toBe(503);
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), error);
    consoleError.mockRestore();
  });

  describe("only the site's own pages may record", () => {
    it.each([["cross-site"], ["same-site"], ["none"]])(
      "answers 403 when Sec-Fetch-Site is %s",
      async (value) => {
        const response = await POST(post({ path: "/en" }, { "Sec-Fetch-Site": value }));

        expect(response.status).toBe(403);
        expect(recordPageView).not.toHaveBeenCalled();
      },
    );

    function withoutFetchMetadata(headers: Record<string, string>) {
      const request = post({ path: "/en" }, headers);
      request.headers.delete("Sec-Fetch-Site");
      return request;
    }

    it("falls back to an Origin that matches the site when Sec-Fetch-Site is absent", async () => {
      recordPageView.mockResolvedValue({ kind: "bot" });

      const response = await POST(withoutFetchMetadata({ Origin: "https://mlaureano.com.br" }));

      expect(response.status).toBe(204);
    });

    it("answers 403 to another Origin when Sec-Fetch-Site is absent", async () => {
      const response = await POST(withoutFetchMetadata({ Origin: "https://evil.example" }));

      expect(response.status).toBe(403);
      expect(recordPageView).not.toHaveBeenCalled();
    });

    it("answers 403 when neither header is present", async () => {
      const response = await POST(withoutFetchMetadata({}));

      expect(response.status).toBe(403);
      expect(recordPageView).not.toHaveBeenCalled();
    });
  });

  it("answers 413 to a body over 1 KB without recording", async () => {
    const response = await POST(post({ path: "/en", referrer: `https://x.com/${"a".repeat(1024)}` }));

    expect(response.status).toBe(413);
    expect(recordPageView).not.toHaveBeenCalled();
  });

  it("accepts a body of exactly 1 KB", async () => {
    recordPageView.mockResolvedValue({ kind: "bot" });
    const skeleton = JSON.stringify({ path: "/en", referrer: "" });
    const body = JSON.stringify({ path: "/en", referrer: "a".repeat(1024 - skeleton.length) });

    expect(new TextEncoder().encode(body).length).toBe(1024);
    expect((await POST(post(body))).status).toBe(204);
  });

  it.each([
    ["invalid JSON", "{not json"],
    ["a non-object", JSON.stringify("/en")],
    ["null", "null"],
    ["a missing path", JSON.stringify({ visitId: "visit-1" })],
    ["a non-string path", JSON.stringify({ path: 42 })],
    ["a non-string visitId", JSON.stringify({ path: "/en", visitId: 1 })],
    ["a non-string ref", JSON.stringify({ path: "/en", ref: ["x"] })],
    ["a non-string referrer", JSON.stringify({ path: "/en", referrer: {} })],
  ])("answers 400 to %s without recording", async (_name, body) => {
    const response = await POST(post(body));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "invalid-body" });
    expect(recordPageView).not.toHaveBeenCalled();
  });

  it("passes on the Visit id of a later Page View", async () => {
    recordPageView.mockResolvedValue({ kind: "recorded", visitId: "visit-1" });

    const response = await POST(post({ path: "/pt-BR", visitId: "visit-1" }));

    expect(response.status).toBe(201);
    expect(recordPageView).toHaveBeenCalledWith(
      expect.objectContaining({ path: "/pt-BR", visitId: "visit-1", ref: null, referrer: null }),
    );
  });

  it.each([
    ["a bot", { kind: "bot" }],
    ["a capped view", { kind: "capped" }],
  ])("answers 204 with no body for %s", async (_name, result) => {
    recordPageView.mockResolvedValue(result);

    const response = await POST(post({ path: "/en" }));

    expect(response.status).toBe(204);
    expect(await response.text()).toBe("");
  });

  it("answers 400 with the reason when the view is rejected", async () => {
    recordPageView.mockResolvedValue({ kind: "rejected", reason: "unknown-visit" });

    const response = await POST(post({ path: "/en", visitId: "old" }));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "unknown-visit" });
  });

  it("records the first Page View of a page load and returns the new Visit id", async () => {
    recordPageView.mockResolvedValue({ kind: "recorded", visitId: "visit-1" });

    const response = await POST(
      post({ path: "/en", ref: "linkedin-post", referrer: "https://www.linkedin.com/" }),
    );

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ visitId: "visit-1" });
    expect(recordPageView).toHaveBeenCalledWith({
      path: "/en",
      visitId: undefined,
      ref: "linkedin-post",
      referrer: "https://www.linkedin.com/",
      userAgent: chrome,
      now: expect.any(Date),
    });
  });
  describe("leaves out the Owner's own Page Views", () => {
    beforeEach(() => {
      recordPageView.mockResolvedValue({ kind: "capped" });
    });

    it("answers 204 without recording when the request carries the Owner's session", async () => {
      auth.mockResolvedValue({ user: { githubId: "1234567" } });

      const response = await POST(post({ path: "/en" }));

      expect(response.status).toBe(204);
      expect(recordPageView).not.toHaveBeenCalled();
    });

    it.each([
      ["no session", null],
      ["another account's session", { user: { githubId: "7654321" } }],
    ])("records with %s", async (_name, session) => {
      auth.mockResolvedValue(session);

      await POST(post({ path: "/en" }));

      expect(recordPageView).toHaveBeenCalledOnce();
    });

    it("records as usual, and logs, when the session can't be read", async () => {
      const error = new Error("MissingSecret");
      auth.mockRejectedValue(error);
      const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

      await POST(post({ path: "/en" }));

      expect(recordPageView).toHaveBeenCalledOnce();
      expect(consoleError).toHaveBeenCalledWith(expect.any(String), error);
      consoleError.mockRestore();
    });
  });
});
