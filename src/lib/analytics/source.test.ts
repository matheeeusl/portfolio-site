import { describe, it, expect } from "vitest";
import { source } from "./source";

const siteHost = "mlaureano.com.br";

describe("source", () => {
  it("is direct with no ref and no referrer", () => {
    expect(source({ ref: null, referrer: null, siteHost })).toBe("direct");
  });

  it("is the referring site's host, without the path", () => {
    expect(
      source({ ref: null, referrer: "https://github.com/matheeeusl?tab=repositories", siteHost }),
    ).toBe("github.com");
  });

  it("is the ref when there is one, over the referrer", () => {
    expect(
      source({ ref: "linkedin-post", referrer: "https://www.linkedin.com/", siteHost }),
    ).toBe("linkedin-post");
  });

  it("lowercases the ref", () => {
    expect(source({ ref: "LinkedIn-Post", referrer: null, siteHost })).toBe("linkedin-post");
  });

  it.each([
    ["spaces and punctuation", "LinkedIn Post!"],
    ["markup", "<script>"],
    ["over 32 characters", "a".repeat(33)],
    ["only whitespace", "   "],
  ])("ignores a ref with %s and falls back to the referrer", (_name, ref) => {
    expect(source({ ref, referrer: "https://github.com/", siteHost })).toBe("github.com");
  });

  it("accepts a ref of exactly 32 characters", () => {
    const ref = "a".repeat(32);
    expect(source({ ref, referrer: null, siteHost })).toBe(ref);
  });

  it.each([
    ["the site itself", "https://mlaureano.com.br/en"],
    ["the site itself under www.", "https://www.mlaureano.com.br/pt-BR"],
    ["a malformed referrer", "not a url"],
    ["a referrer without a host", "about:blank"],
    ["an empty referrer", ""],
  ])("is direct for %s", (_name, referrer) => {
    expect(source({ ref: null, referrer, siteHost })).toBe("direct");
  });

  it("is the app id for an Android app referrer, like the LinkedIn app's", () => {
    expect(
      source({ ref: null, referrer: "android-app://com.linkedin.android/", siteHost }),
    ).toBe("com.linkedin.android");
  });

  it("drops a leading www. from the referring host", () => {
    expect(source({ ref: null, referrer: "https://www.linkedin.com/", siteHost })).toBe(
      "linkedin.com",
    );
  });
});
