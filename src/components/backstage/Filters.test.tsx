import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Filters } from "./Filters";

describe("Filters", () => {
  it("links each range, keeping the Source and view, and marks the current one", () => {
    render(<Filters range="30d" source="linkedin" view="visits" />);

    const nav = screen.getByRole("navigation", { name: "Range" });
    const link = (key: string) => nav.querySelector(`a[data-range="${key}"]`);
    expect(link("7d")).toHaveAttribute("href", "/backstage?source=linkedin&view=visits");
    expect(link("30d")).toHaveAttribute("href", "/backstage?range=30d&source=linkedin&view=visits");
    expect(link("90d")).toHaveAttribute("href", "/backstage?range=90d&source=linkedin&view=visits");
    expect(link("30d")).toHaveAttribute("aria-current", "page");
    expect(link("7d")).not.toHaveAttribute("aria-current");
  });

  it("shows the Source filter as a chip that removes it", () => {
    render(<Filters range="30d" source="linkedin" view="breakdown" />);

    expect(screen.getByRole("link", { name: "Source: linkedin, remove filter" })).toHaveAttribute(
      "href",
      "/backstage?range=30d",
    );
  });

  it("shows no chip without a Source filter", () => {
    render(<Filters range="7d" view="breakdown" />);

    expect(screen.queryByRole("link", { name: /remove filter/ })).not.toBeInTheDocument();
  });
});
