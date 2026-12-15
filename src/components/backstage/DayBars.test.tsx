import { render, screen, within } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import type { DayCount } from "@/lib/backstage/readDashboard";
import { DayBars } from "./DayBars";

const week: DayCount[] = [
  { day: "2026-12-09", visits: 2, engaged: 1 },
  { day: "2026-12-10", visits: 0, engaged: 0 },
  { day: "2026-12-11", visits: 4, engaged: 0 },
  { day: "2026-12-12", visits: 1, engaged: 1 },
  { day: "2026-12-13", visits: 0, engaged: 0 },
  { day: "2026-12-14", visits: 3, engaged: 2 },
  { day: "2026-12-15", visits: 1, engaged: 0 },
];

const month: DayCount[] = Array.from({ length: 30 }, (_, i) => ({
  day: `2026-11-${String(i + 1).padStart(2, "0")}`,
  visits: i % 3,
  engaged: i % 3 === 2 ? 1 : 0,
}));

describe("DayBars", () => {
  it("writes each day's Visits on its column on a week, and names the days", () => {
    render(<DayBars days={week} today="2026-12-15" />);

    const columns = screen.getAllByTestId("day-column");
    expect(columns.map((c) => c.textContent)).toEqual(["2", "0", "4", "1", "0", "3", "1"]);
    expect(screen.getAllByTestId("day-label").map((l) => l.textContent)).toEqual([
      "Wed",
      "Thu",
      "Fri",
      "Sat",
      "Sun",
      "Mon",
      "today",
    ]);
  });

  it("keeps the numbers to hover on longer ranges", () => {
    render(<DayBars days={month} today="2026-11-30" />);

    const columns = screen.getAllByTestId("day-column");
    expect(columns).toHaveLength(30);
    expect(columns[2]).toHaveTextContent("");
    expect(columns[2]).toHaveAttribute("title", "2026-11-03: 2 Visits, 1 Engaged");
    expect(screen.queryAllByTestId("day-label")).toHaveLength(0);
  });

  it("scales columns to the busiest day, with the Engaged share inside", () => {
    render(<DayBars days={week} today="2026-12-15" />);

    const bars = screen.getAllByTestId("day-bar");
    expect(bars[2]).toHaveStyle({ height: "100%" });
    expect(bars[0]).toHaveStyle({ height: "50%" });
    expect(within(bars[0]).getByTestId("engaged-part")).toHaveStyle({ height: "50%" });
  });

  it("lists every day for screen readers", () => {
    render(<DayBars days={week} today="2026-12-15" />);

    const table = screen.getByRole("table", { name: "Visits per day" });
    expect(within(table).getAllByRole("row")).toHaveLength(8);
    expect(within(table).getByRole("row", { name: "2026-12-14 3 2" })).toBeInTheDocument();
  });

  it("says so when the range had no Visits", () => {
    render(<DayBars days={week.map((d) => ({ ...d, visits: 0, engaged: 0 }))} today="2026-12-15" />);

    expect(screen.getByText("Nothing in this range.")).toBeInTheDocument();
    expect(screen.queryByTestId("day-column")).not.toBeInTheDocument();
  });
});
