// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import type { NextAuthConfig } from "next-auth";

// Capture the config auth.ts hands to Auth.js, instead of starting Auth.js.
const { NextAuth } = vi.hoisted(() => ({
  NextAuth: vi.fn<(config: NextAuthConfig) => unknown>(() => ({
    handlers: {},
    auth: vi.fn(),
    signIn: vi.fn(),
    signOut: vi.fn(),
  })),
}));
vi.mock("next-auth", () => ({ default: NextAuth }));

await import("./auth");
const config = NextAuth.mock.calls[0][0];

describe("Auth.js config", () => {
  it("names GitHub's issuer, which GitHub's sign-in callback sends back and Auth.js checks", () => {
    const [github] = config.providers as unknown as { id: string; options?: { issuer?: string } }[];

    expect(github.id).toBe("github");
    expect(github.options?.issuer).toBe("https://github.com/login/oauth");
  });

  describe("signIn", () => {
    const signIn = (id: unknown) =>
      config.callbacks!.signIn!({ profile: { id }, user: {}, account: null } as unknown as Parameters<
        NonNullable<NonNullable<NextAuthConfig["callbacks"]>["signIn"]>
      >[0]);

    beforeEach(() => vi.stubEnv("OWNER_GITHUB_ID", "17753220"));
    afterEach(() => vi.unstubAllEnvs());

    it("lets the Owner in, with GitHub's id sent as a number", async () => {
      expect(await signIn(17753220)).toBe(true);
    });

    it("refuses any other account", async () => {
      expect(await signIn(999)).toBe(false);
    });

    it("refuses everyone when the Owner isn't configured", async () => {
      vi.stubEnv("OWNER_GITHUB_ID", "");

      expect(await signIn(17753220)).toBe(false);
    });
  });

  it("keeps the GitHub id in the token and puts it in the session", async () => {
    const callbacks = config.callbacks!;
    const token = await callbacks.jwt!({ token: {}, profile: { id: 17753220 } } as unknown as Parameters<
      NonNullable<typeof callbacks.jwt>
    >[0]);
    const session = await callbacks.session!({ session: { user: {} }, token } as unknown as Parameters<
      NonNullable<typeof callbacks.session>
    >[0]);

    expect(session).toMatchObject({ user: { githubId: "17753220" } });
  });
});
