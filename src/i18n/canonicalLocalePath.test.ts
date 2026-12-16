import { describe, it, expect } from "vitest";
import { canonicalLocalePath } from "./canonicalLocalePath";

describe("canonicalLocalePath", () => {
  it.each([
    ["/en", "/matheus/en"],
    ["/pt-BR", "/matheus/pt-BR"],
    ["/en/", "/matheus/en/"],
    ["/pt-BR/some/Deep/path", "/matheus/pt-BR/some/Deep/path"],
  ])("moves the old root path %s to %s", (pathname, expected) => {
    expect(canonicalLocalePath(pathname)).toBe(expected);
  });

  it.each([
    ["/pt-br", "/matheus/pt-BR"],
    ["/PT-BR", "/matheus/pt-BR"],
    ["/EN", "/matheus/en"],
    ["/En/x", "/matheus/en/x"],
  ])("moves the wrong-case old path %s to %s in one step", (pathname, expected) => {
    expect(canonicalLocalePath(pathname)).toBe(expected);
  });

  it.each([
    ["/Matheus/PT-br", "/matheus/pt-BR"],
    ["/MATHEUS/en", "/matheus/en"],
    ["/matheus/pt-br", "/matheus/pt-BR"],
    ["/matheus/EN/", "/matheus/en/"],
    ["/Matheus/en/some/Deep/path", "/matheus/en/some/Deep/path"],
  ])("fixes the case of %s to %s", (pathname, expected) => {
    expect(canonicalLocalePath(pathname)).toBe(expected);
  });

  it.each(["/matheus/en", "/matheus/pt-BR", "/matheus/en/anything", "/matheus/pt-BR/"])(
    "leaves the canonical path %s alone",
    (pathname) => {
      expect(canonicalLocalePath(pathname)).toBeNull();
    },
  );

  it.each([
    "/",
    "",
    "/fr",
    "/EN-US",
    "/pt",
    "/favicon.ico",
    "/api/analytics",
    "/matheus",
    "/MATHEUS",
    "/matheus/",
    "/matheus/es",
    "/Matheus/es",
    "/matheusx/en",
    "/backstage",
  ])("does not redirect %j, which is not an Owner's Site locale path", (pathname) => {
    expect(canonicalLocalePath(pathname)).toBeNull();
  });
});
