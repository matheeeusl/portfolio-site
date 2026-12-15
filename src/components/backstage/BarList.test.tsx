import { render, screen, within } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { BarList } from "./BarList";

describe("BarList", () => {
  it("shows each label with its count, in the order given", () => {
    render(
      <BarList
        label="Page Views per locale"
        items={[
          { key: "pt-BR", count: 12 },
          { key: "en", count: 3 },
        ]}
      />,
    );

    const rows = within(screen.getByRole("list", { name: "Page Views per locale" })).getAllByRole("listitem");
    expect(rows.map((row) => row.textContent)).toEqual(["pt-BR12", "en3"]);
  });

  it("scales each bar to the largest count", () => {
    render(
      <BarList
        label="Sources"
        items={[
          { key: "linkedin", count: 8 },
          { key: "direct", count: 2 },
        ]}
      />,
    );

    const bars = screen.getAllByTestId("bar");
    expect(bars.map((bar) => bar.style.width)).toEqual(["100%", "25%"]);
  });

  it("can scale bars to a given maximum, to compare with another list", () => {
    render(<BarList label="Visits with a Click" items={[{ key: "linkedin", count: 2 }]} scaleTo={8} />);

    expect(screen.getByTestId("bar").style.width).toBe("25%");
  });

  it("can show a label other than the key", () => {
    render(<BarList label="Clicks" items={[{ key: "project:shop:repo", count: 1 }]} labelOf={() => "shop · repo"} />);

    expect(screen.getByText("shop · repo")).toBeInTheDocument();
  });

  it("says so when there is nothing to show", () => {
    render(<BarList label="Page Views per locale" items={[]} />);

    expect(screen.getByText("Nothing in this range.")).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });
});
