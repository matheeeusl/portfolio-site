import { describe, it, expect } from "vitest";
import { canonicalLocalePath } from "./canonicalLocalePath";

describe("canonicalLocalePath", () => {
  it.each([
    ["/pt-br", "/pt-BR"],
    ["/PT-BR", "/pt-BR"],
    ["/EN", "/en"],
    ["/En", "/en"],
  ])("rewrites %s to %s", (pathname, expected) => {
    expect(canonicalLocalePath(pathname)).toBe(expected);
  });

  it("keeps the rest of the path", () => {
    expect(canonicalLocalePath("/pt-br/some/Deep/path")).toBe(
      "/pt-BR/some/Deep/path",
    );
  });

  it("keeps a trailing slash", () => {
    expect(canonicalLocalePath("/EN/")).toBe("/en/");
  });

  it.each(["/en", "/pt-BR", "/en/anything", "/pt-BR/"])(
    "leaves the canonical path %s alone",
    (pathname) => {
      expect(canonicalLocalePath(pathname)).toBeNull();
    },
  );

  it.each(["/", "", "/fr", "/EN-US", "/favicon.ico", "/api/analytics", "/pt"])(
    "does not redirect %j, which is not a supported locale",
    (pathname) => {
      expect(canonicalLocalePath(pathname)).toBeNull();
    },
  );
});
