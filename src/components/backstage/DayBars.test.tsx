import { render, screen, within } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { DayBars } from "./DayBars";

const days = [
  { day: "2026-12-13", count: 4 },
  { day: "2026-12-14", count: 0 },
  { day: "2026-12-15", count: 2 },
];

describe("DayBars", () => {
  it("shows the total and the busiest day", () => {
    render(<DayBars days={days} />);

    expect(screen.getByText("6 Page Views")).toBeInTheDocument();
    expect(screen.getByText("Busiest day: 2026-12-13, 4")).toBeInTheDocument();
  });

  it("scales each day's column to the busiest day, with the count on hover", () => {
    render(<DayBars days={days} />);

    const columns = screen.getAllByTestId("day-bar");
    expect(columns.map((c) => c.style.height)).toEqual(["100%", "0%", "50%"]);
    expect(columns.map((c) => c.getAttribute("title"))).toEqual([
      "2026-12-13: 4",
      "2026-12-14: 0",
      "2026-12-15: 2",
    ]);
  });

  it("labels the first and last day under the columns", () => {
    render(<DayBars days={days} />);

    expect(screen.getByText("2026-12-13", { selector: "span" })).toBeInTheDocument();
    expect(screen.getByText("2026-12-15", { selector: "span" })).toBeInTheDocument();
  });

  it("has a table with every day for screen readers", () => {
    render(<DayBars days={days} />);

    const rows = within(screen.getByRole("table", { name: "Page Views per day" })).getAllByRole("row");
    expect(rows.slice(1).map((row) => row.textContent)).toEqual(["2026-12-134", "2026-12-140", "2026-12-152"]);
  });

  it("says so when the range has no Page Views", () => {
    render(<DayBars days={days.map((d) => ({ ...d, count: 0 }))} />);

    expect(screen.getByText("No Page Views in this range.")).toBeInTheDocument();
    expect(screen.queryAllByTestId("day-bar")).toEqual([]);
  });
});
