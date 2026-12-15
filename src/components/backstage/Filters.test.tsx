import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Filters, backstageHref } from "./Filters";

describe("backstageHref", () => {
  it("leaves out the defaults", () => {
    expect(backstageHref({ range: "30d" })).toBe("/backstage");
  });

  it("keeps the range and the Source", () => {
    expect(backstageHref({ range: "7d", source: "linkedin" })).toBe("/backstage?range=7d&source=linkedin");
  });

  it("encodes a Source", () => {
    expect(backstageHref({ range: "30d", source: "a b&c" })).toBe("/backstage?source=a+b%26c");
  });
});

describe("Filters", () => {
  it("links each range, keeping the Source, and marks the current one", () => {
    render(<Filters range="7d" source="linkedin" sources={["linkedin", "direct"]} />);

    const nav = screen.getByRole("navigation", { name: "Range" });
    const link = (name: string) => nav.querySelector(`a[data-range="${name}"]`);
    expect(link("7d")).toHaveAttribute("href", "/backstage?range=7d&source=linkedin");
    expect(link("30d")).toHaveAttribute("href", "/backstage?source=linkedin");
    expect(link("90d")).toHaveAttribute("href", "/backstage?range=90d&source=linkedin");
    expect(link("7d")).toHaveAttribute("aria-current", "page");
    expect(link("30d")).not.toHaveAttribute("aria-current");
  });

  it("links each Source, plus All, keeping the range", () => {
    render(<Filters range="7d" source="linkedin" sources={["linkedin", "direct"]} />);

    expect(screen.getByRole("link", { name: "All" })).toHaveAttribute("href", "/backstage?range=7d");
    expect(screen.getByRole("link", { name: "direct" })).toHaveAttribute("href", "/backstage?range=7d&source=direct");
    expect(screen.getByRole("link", { name: "linkedin" })).toHaveAttribute("aria-current", "page");
  });

  it("marks All when no Source is chosen", () => {
    render(<Filters range="30d" sources={["direct"]} />);

    expect(screen.getByRole("link", { name: "All" })).toHaveAttribute("aria-current", "page");
  });

  it("keeps a chosen Source listed even when the range has none from it", () => {
    render(<Filters range="30d" source="linkedin" sources={["direct"]} />);

    expect(screen.getByRole("link", { name: "linkedin" })).toHaveAttribute("aria-current", "page");
  });
});
