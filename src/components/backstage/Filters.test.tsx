import { render, screen, within } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Filters } from "./Filters";

describe("Filters", () => {
  it("links each range, keeping the Source and view, and marks the current one", () => {
    render(<Filters site="matheus" range="30d" source="linkedin" view="visits" />);

    const nav = screen.getByRole("navigation", { name: "Range" });
    const link = (key: string) => nav.querySelector(`a[data-range="${key}"]`);
    expect(link("7d")).toHaveAttribute("href", "/backstage?source=linkedin&view=visits");
    expect(link("30d")).toHaveAttribute("href", "/backstage?range=30d&source=linkedin&view=visits");
    expect(link("90d")).toHaveAttribute("href", "/backstage?range=90d&source=linkedin&view=visits");
    expect(link("30d")).toHaveAttribute("aria-current", "page");
    expect(link("7d")).not.toHaveAttribute("aria-current");
  });

  it("keeps Melissa's Site on the range links", () => {
    render(<Filters site="melissa" range="7d" view="breakdown" />);

    const nav = screen.getByRole("navigation", { name: "Range" });
    expect(nav.querySelector('a[data-range="30d"]')).toHaveAttribute("href", "/backstage?site=melissa&range=30d");
  });

  it("switches Site, keeping the range and view but not the Source, and marks the current one", () => {
    render(<Filters site="matheus" range="30d" source="linkedin" view="visits" />);

    const nav = screen.getByRole("navigation", { name: "Site" });
    const matheus = within(nav).getByRole("link", { name: "Matheus" });
    const melissa = within(nav).getByRole("link", { name: "Melissa" });
    expect(melissa).toHaveAttribute("href", "/backstage?site=melissa&range=30d&view=visits");
    expect(matheus).toHaveAttribute("href", "/backstage?range=30d&view=visits");
    expect(matheus).toHaveAttribute("aria-current", "page");
    expect(melissa).not.toHaveAttribute("aria-current");
  });

  it("names the other Site in the chip when filtered by it", () => {
    render(<Filters site="melissa" range="7d" source="site:matheus" view="breakdown" />);

    expect(
      screen.getByRole("link", { name: "Source: Matheus's Site, remove filter" }),
    ).toHaveAttribute("href", "/backstage?site=melissa");
  });

  it("shows the Source filter as a chip that removes it", () => {
    render(<Filters site="matheus" range="30d" source="linkedin" view="breakdown" />);

    expect(screen.getByRole("link", { name: "Source: linkedin, remove filter" })).toHaveAttribute(
      "href",
      "/backstage?range=30d",
    );
  });

  it("shows no chip without a Source filter", () => {
    render(<Filters site="matheus" range="7d" view="breakdown" />);

    expect(screen.queryByRole("link", { name: /remove filter/ })).not.toBeInTheDocument();
  });
});
