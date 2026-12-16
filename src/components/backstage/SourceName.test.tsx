import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { SourceName, siteFirstName, sourceText } from "./SourceName";

describe("sourceText", () => {
  it.each([
    ["site:matheus", "Matheus's Site"],
    ["site:melissa", "Melissa's Site"],
    ["linkedin-post", "linkedin-post"],
    ["direct", "direct"],
    ["site:nobody", "site:nobody"],
  ])("reads %s as %s", (source, text) => {
    expect(sourceText(source)).toBe(text);
  });
});

describe("siteFirstName", () => {
  it.each([
    ["matheus", "Matheus"],
    ["melissa", "Melissa"],
  ] as const)("calls %s's Site by %s", (site, name) => {
    expect(siteFirstName(site)).toBe(name);
  });
});

describe("SourceName", () => {
  it("marks the other Site with a Site badge, read as that Site", () => {
    render(<SourceName source="site:melissa" />);

    expect(screen.getByText("Site")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("Melissa")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("Melissa's Site")).toHaveClass("sr-only");
  });

  it("shows any other Source as it is", () => {
    const { container } = render(<SourceName source="github.com" />);

    expect(container).toHaveTextContent(/^github\.com$/);
  });
});
