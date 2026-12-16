import { render, screen, within } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { SourcesTable } from "./SourcesTable";

const sources = [
  { source: "linkedin", visits: 4, engaged: 1 },
  { source: "direct", visits: 2, engaged: 0 },
];

describe("SourcesTable", () => {
  it("shows Visits and Engaged Visits per Source", () => {
    render(<SourcesTable site="matheus" sources={sources} range="7d" view="breakdown" />);

    const rows = screen.getAllByRole("row").slice(1);
    expect(rows.map((r) => r.textContent)).toEqual(["linkedin41 (25%)", "direct20 (0%)"]);
  });

  it("filters the page by a Source from its row, keeping the range and view", () => {
    render(<SourcesTable site="matheus" sources={sources} range="30d" view="visits" />);

    expect(screen.getByRole("link", { name: "linkedin" })).toHaveAttribute(
      "href",
      "/backstage?range=30d&source=linkedin&view=visits",
    );
  });

  it("marks the filtered Source, whose row clears the filter", () => {
    render(<SourcesTable site="matheus" sources={sources} range="7d" source="linkedin" view="breakdown" />);

    const link = screen.getByRole("link", { name: "linkedin" });
    expect(link).toHaveAttribute("href", "/backstage");
    expect(link).toHaveAttribute("aria-current", "true");
    expect(within(screen.getAllByRole("row")[2]).getByRole("link")).not.toHaveAttribute("aria-current");
  });

  it("names a Source from the other Site, and keeps the Site in its link", () => {
    render(
      <SourcesTable
        site="melissa"
        sources={[{ source: "site:matheus", visits: 3, engaged: 2 }]}
        range="7d"
        view="breakdown"
      />,
    );

    expect(screen.getByRole("link", { name: "Matheus's Site" })).toHaveAttribute(
      "href",
      "/backstage?site=melissa&source=site%3Amatheus",
    );
  });

  it("says so when the range had no Visits", () => {
    render(<SourcesTable site="matheus" sources={[]} range="7d" view="breakdown" />);

    expect(screen.getByText("Nothing in this range.")).toBeInTheDocument();
  });
});
