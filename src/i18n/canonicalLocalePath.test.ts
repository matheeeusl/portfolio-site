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

  it.each([
    ["/Melissa/PT-br", "/melissa/pt-BR"],
    ["/MELISSA/es", "/melissa/es"],
    ["/melissa/ES/x", "/melissa/es/x"],
  ])("fixes the case of Melissa's %s to %s", (pathname, expected) => {
    expect(canonicalLocalePath(pathname)).toBe(expected);
  });

  it.each([
    ["/mel/pt-BR", "/melissa/pt-BR"],
    ["/mel/es/some/path", "/melissa/es/some/path"],
    ["/MEL/EN", "/melissa/en"],
    ["/Mel/pt-br/", "/melissa/pt-BR/"],
  ])("moves the alias path %s to %s in one step", (pathname, expected) => {
    expect(canonicalLocalePath(pathname)).toBe(expected);
  });

  it.each([
    "/matheus/en",
    "/matheus/pt-BR",
    "/matheus/en/anything",
    "/matheus/pt-BR/",
    "/melissa/pt-BR",
    "/melissa/en",
    "/melissa/es",
    "/melissa/es/anything",
  ])(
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
    "/es",
    "/ES",
    "/melissa",
    "/mel",
    "/melissa/fr",
    "/mel/fr",
    "/MEL/fr",
    "/matheusx/en",
    "/backstage",
  ])("does not redirect %j, which is not a Site locale path", (pathname) => {
    expect(canonicalLocalePath(pathname)).toBeNull();
  });
});
