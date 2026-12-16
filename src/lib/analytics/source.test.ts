import { describe, it, expect } from "vitest";
import { source } from "./source";

const siteHost = "mlaureano.com.br";
const sitePaths = { matheus: "/matheus", melissa: "/melissa" };
const base = { siteHost, site: "matheus" as const, sitePaths };

describe("source", () => {
  it("is direct with no ref and no referrer", () => {
    expect(source({ ref: null, referrer: null, ...base })).toBe("direct");
  });

  it("is the referring site's host, without the path", () => {
    expect(
      source({ ref: null, referrer: "https://github.com/matheeeusl?tab=repositories", ...base }),
    ).toBe("github.com");
  });

  it("is the ref when there is one, over the referrer", () => {
    expect(
      source({ ref: "linkedin-post", referrer: "https://www.linkedin.com/", ...base }),
    ).toBe("linkedin-post");
  });

  it("lowercases the ref", () => {
    expect(source({ ref: "LinkedIn-Post", referrer: null, ...base })).toBe("linkedin-post");
  });

  it.each([
    ["spaces and punctuation", "LinkedIn Post!"],
    ["markup", "<script>"],
    ["over 32 characters", "a".repeat(33)],
    ["only whitespace", "   "],
  ])("ignores a ref with %s and falls back to the referrer", (_name, ref) => {
    expect(source({ ref, referrer: "https://github.com/", ...base })).toBe("github.com");
  });

  it("accepts a ref of exactly 32 characters", () => {
    const ref = "a".repeat(32);
    expect(source({ ref, referrer: null, ...base })).toBe(ref);
  });

  describe("a referrer on our own domain", () => {
    it.each([
      ["matheus", "https://mlaureano.com.br/melissa/pt-BR", "site:melissa"],
      ["matheus", "https://www.mlaureano.com.br/melissa/es#shelf", "site:melissa"],
      ["melissa", "https://mlaureano.com.br/matheus/en?x=1", "site:matheus"],
      ["melissa", "https://mlaureano.com.br/Matheus/en", "site:matheus"],
    ] as const)("on %s's Visit, from %s, is the other Site, never its path", (site, referrer, expected) => {
      expect(source({ ref: null, referrer, siteHost, site, sitePaths })).toBe(expected);
    });

    it.each([
      ["the same Site", "matheus", "https://mlaureano.com.br/matheus/pt-BR"],
      ["the same Site (Melissa's)", "melissa", "https://mlaureano.com.br/melissa/en"],
      ["the root", "matheus", "https://mlaureano.com.br/"],
      ["an old root path", "melissa", "https://mlaureano.com.br/en"],
      ["an unknown path", "matheus", "https://mlaureano.com.br/backstage"],
      ["a path that only starts like a Site", "matheus", "https://mlaureano.com.br/melissax/en"],
    ] as const)("is direct from %s", (_name, site, referrer) => {
      expect(source({ ref: null, referrer, siteHost, site, sitePaths })).toBe("direct");
    });

    it("loses to a ref tag", () => {
      expect(
        source({ ref: "card", referrer: "https://mlaureano.com.br/melissa/en", ...base }),
      ).toBe("card");
    });
  });

  it.each([
    ["the site itself", "https://mlaureano.com.br/en"],
    ["the site itself under www.", "https://www.mlaureano.com.br/pt-BR"],
    ["a malformed referrer", "not a url"],
    ["a referrer without a host", "about:blank"],
    ["an empty referrer", ""],
  ])("is direct for %s", (_name, referrer) => {
    expect(source({ ref: null, referrer, ...base })).toBe("direct");
  });

  it("is the app id for an Android app referrer, like the LinkedIn app's", () => {
    expect(
      source({ ref: null, referrer: "android-app://com.linkedin.android/", ...base }),
    ).toBe("com.linkedin.android");
  });

  it("drops a leading www. from the referring host", () => {
    expect(source({ ref: null, referrer: "https://www.linkedin.com/", ...base })).toBe(
      "linkedin.com",
    );
  });
});
