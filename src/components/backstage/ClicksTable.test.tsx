import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { ClicksTable } from "./ClicksTable";

describe("ClicksTable", () => {
  it("shows Clicks per Click Target by group, with each group's total", () => {
    render(
      <ClicksTable
        clicks={[
          {
            group: "project",
            targets: [
              { key: "project:proj-shop:repo", count: 2 },
              { key: "project:proj-shop:live", count: 1 },
            ],
          },
          { group: "contact", targets: [{ key: "contact:email-copy", count: 1 }] },
          { group: "resume", targets: [{ key: "resume:download", count: 4 }] },
        ]}
      />,
    );

    expect(screen.getAllByRole("heading").map((h) => h.textContent)).toEqual(["Projects · 3", "Contact · 1", "Resume · 4"]);
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "shop · repo2",
      "shop · live1",
      "email-copy1",
      "resume download4",
    ]);
  });

  it("groups the links to the other Site as Other Site, after Contact", () => {
    render(
      <ClicksTable
        clicks={[
          { group: "contact", targets: [{ key: "contact:instagram", count: 2 }] },
          {
            group: "site",
            targets: [
              { key: "site:matheus:note", count: 1 },
              { key: "site:matheus:family", count: 1 },
            ],
          },
        ]}
      />,
    );

    expect(screen.getAllByRole("heading").map((h) => h.textContent)).toEqual(["Contact · 2", "Other Site · 2"]);
    expect(screen.getByText("Matheus · sticky note")).toBeInTheDocument();
  });

  it("folds the section links away", () => {
    render(<ClicksTable clicks={[{ group: "section", targets: [{ key: "section:about", count: 3 }] }]} />);

    const folded = screen.getByText("Section links · 3").closest("details");
    expect(folded).not.toBeNull();
    expect(folded).not.toHaveAttribute("open");
  });

  it("says so when the range had no Clicks", () => {
    render(<ClicksTable clicks={[]} />);

    expect(screen.getByText("Nothing in this range.")).toBeInTheDocument();
  });
});
