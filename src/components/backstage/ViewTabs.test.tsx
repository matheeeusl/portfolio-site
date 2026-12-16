import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { ViewTabs } from "./ViewTabs";

describe("ViewTabs", () => {
  it("links Breakdown and Visits, keeping the range and Source, and marks the open one", () => {
    render(<ViewTabs site="matheus" range="30d" source="linkedin" view="breakdown" visits={12} />);

    const breakdown = screen.getByRole("link", { name: "Breakdown" });
    const visits = screen.getByRole("link", { name: "Visits (12)" });
    expect(breakdown).toHaveAttribute("href", "/backstage?range=30d&source=linkedin");
    expect(visits).toHaveAttribute("href", "/backstage?range=30d&source=linkedin&view=visits");
    expect(breakdown).toHaveAttribute("aria-current", "page");
    expect(visits).not.toHaveAttribute("aria-current");
  });

  it("keeps Melissa's Site", () => {
    render(<ViewTabs site="melissa" range="7d" view="breakdown" visits={2} />);

    expect(screen.getByRole("link", { name: "Visits (2)" })).toHaveAttribute(
      "href",
      "/backstage?site=melissa&view=visits",
    );
  });
});
