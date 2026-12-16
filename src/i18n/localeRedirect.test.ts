import { describe, it, expect } from "vitest";
import { localeRedirect } from "./localeRedirect";

describe("localeRedirect", () => {
  it.each(["/", "/matheus", "/matheus/", "/MATHEUS", "/Matheus/"])(
    "sends %s to the Owner's Site default locale with a temporary redirect",
    (pathname) => {
      expect(localeRedirect(pathname)).toEqual({
        pathname: "/matheus/pt-BR",
        status: 307,
      });
    },
  );

  it.each([
    // Old root URLs, and any path under them.
    ["/en", "/matheus/en"],
    ["/pt-BR", "/matheus/pt-BR"],
    ["/en/", "/matheus/en/"],
    ["/pt-BR/some/path", "/matheus/pt-BR/some/path"],
    // Wrong case, straight to the canonical URL (never via /pt-BR).
    ["/pt-br", "/matheus/pt-BR"],
    ["/EN", "/matheus/en"],
    ["/pt-br/some/path", "/matheus/pt-BR/some/path"],
    ["/Matheus/PT-br", "/matheus/pt-BR"],
    ["/MATHEUS/en", "/matheus/en"],
    ["/matheus/pt-br", "/matheus/pt-BR"],
  ])("sends %s to %s with a permanent redirect", (pathname, target) => {
    expect(localeRedirect(pathname)).toEqual({ pathname: target, status: 308 });
  });

  it.each([
    "/matheus/en",
    "/matheus/pt-BR",
    "/matheus/es",
    "/foo",
    "/fr",
    "/backstage",
    "/favicon.ico",
    "/logo.svg",
    "/robots.txt",
    "/sitemap.xml",
    "",
  ])("leaves %j alone", (pathname) => {
    expect(localeRedirect(pathname)).toBeNull();
  });
});
