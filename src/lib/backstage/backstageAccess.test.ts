import { describe, it, expect } from "vitest";
import { backstageAccess } from "./backstageAccess";

const owner = "1234567";
const ownerSession = { user: { githubId: "1234567" } };
const strangerSession = { user: { githubId: "7654321" } };

describe("backstageAccess", () => {
  it("asks to sign in when there is no session", () => {
    expect(backstageAccess(null, owner)).toBe("sign-in");
  });

  it("shows the dashboard to the Owner", () => {
    expect(backstageAccess(ownerSession, owner)).toBe("dashboard");
  });

  it("is not found for another GitHub account", () => {
    expect(backstageAccess(strangerSession, owner)).toBe("not-found");
  });

  it("is not found for a session without a GitHub id", () => {
    expect(backstageAccess({ user: {} }, owner)).toBe("not-found");
    expect(backstageAccess({}, owner)).toBe("not-found");
  });

  it("stays shut when the Owner is not configured", () => {
    expect(backstageAccess(ownerSession, undefined)).toBe("not-found");
    expect(backstageAccess(ownerSession, "")).toBe("not-found");
    expect(backstageAccess(ownerSession, "   ")).toBe("not-found");
  });

  it("does not let an empty GitHub id match an empty Owner", () => {
    expect(backstageAccess({ user: { githubId: "" } }, "")).toBe("not-found");
  });

  it("ignores whitespace around the configured Owner id", () => {
    expect(backstageAccess(ownerSession, " 1234567\n")).toBe("dashboard");
  });
});
