import { describe, it, expect } from "vitest";
import { defaultLocale } from "./config";
import { localeRedirect } from "./localeRedirect";

describe("localeRedirect", () => {
  it("sends the root to the default locale with a temporary redirect", () => {
    expect(localeRedirect("/")).toEqual({
      pathname: `/${defaultLocale}`,
      status: 307,
    });
  });

  it.each([
    ["/pt-br", "/pt-BR"],
    ["/EN", "/en"],
    ["/pt-br/some/path", "/pt-BR/some/path"],
  ])(
    "sends the wrong-case %s to %s with a permanent redirect",
    (pathname, target) => {
      expect(localeRedirect(pathname)).toEqual({
        pathname: target,
        status: 308,
      });
    },
  );

  it.each([
    "/en",
    "/pt-BR",
    "/fr",
    "/favicon.ico",
    "/logo.svg",
    "/robots.txt",
    "",
  ])("leaves %j alone", (pathname) => {
    expect(localeRedirect(pathname)).toBeNull();
  });
});
