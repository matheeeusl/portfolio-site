import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Headline } from "./Headline";

// Tue 15 Dec 2026, 16:00 in Brasília.
const now = new Date("2026-12-15T19:00:00Z");
const threeHoursAgo = new Date("2026-12-15T16:00:00Z");

describe("Headline", () => {
  it("says when the last Visit was and how many Visits and Engaged Visits the range had", () => {
    render(<Headline site="matheus" visits={24} engaged={5} lastVisitAt={threeHoursAgo} range="7d" now={now} />);

    expect(screen.getByTestId("headline")).toHaveTextContent("Last Visit 3 h ago · 24 Visits · 5 Engaged");
    expect(screen.getByText("Matheus's Site · last 7 days")).toBeInTheDocument();
    expect(screen.getByText("3 h ago")).toHaveAttribute("title", "Tue, 15 Dec 2026 13:00 (Brasília)");
  });

  it("says which Source it is for when filtered", () => {
    render(<Headline site="matheus" visits={1} engaged={0} lastVisitAt={threeHoursAgo} range="30d" source="linkedin" now={now} />);

    expect(screen.getByTestId("headline")).toHaveTextContent("1 Visit · 0 Engaged");
    expect(screen.getByText("Matheus's Site · last 30 days, from linkedin")).toBeInTheDocument();
  });

  it("names Melissa's Site, and the other Site as a Source", () => {
    render(
      <Headline site="melissa" visits={3} engaged={2} lastVisitAt={threeHoursAgo} range="7d" source="site:matheus" now={now} />,
    );

    expect(screen.getByText("Melissa's Site · last 7 days, from Matheus's Site")).toBeInTheDocument();
  });

  it("still gives the last Visit when the range had none", () => {
    render(<Headline site="matheus" visits={0} engaged={0} lastVisitAt={new Date("2026-12-03T23:40:00Z")} range="7d" now={now} />);

    expect(screen.getByTestId("headline")).toHaveTextContent("No Visits in the last 7 days · Last Visit Thu, 3 Dec 20:40");
  });

  it("says so when there has never been a Visit", () => {
    render(<Headline site="matheus" visits={0} engaged={0} lastVisitAt={null} range="7d" now={now} />);

    expect(screen.getByTestId("headline")).toHaveTextContent("No Visits yet");
  });
});
