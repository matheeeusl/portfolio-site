import { render, screen, within } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import type { VisitSummary } from "@/lib/backstage/readVisits";
import { VisitList } from "./VisitList";

const at = (iso: string) => new Date(iso);
// Tue 15 Dec 2026, 16:00 in Brasília.
const now = at("2026-12-15T19:00:00Z");

const engaged: VisitSummary = {
  id: "v1",
  source: "linkedin",
  deviceClass: "mobile",
  startedAt: at("2026-12-15T12:00:00Z"),
  events: [
    { kind: "page-view", locale: "en", at: at("2026-12-15T12:00:00Z") },
    { kind: "click", target: "section:projects", at: at("2026-12-15T12:00:42Z") },
    { kind: "click", target: "contact:email-copy", at: at("2026-12-15T12:03:05Z") },
  ],
};

const browsing: VisitSummary = {
  id: "v2",
  source: "direct",
  deviceClass: "desktop",
  startedAt: at("2026-12-15T02:30:00Z"), // 14 Dec 23:30 in Brasília
  events: [
    { kind: "page-view", locale: "pt-BR", at: at("2026-12-15T02:30:00Z") },
    { kind: "page-view", locale: "en", at: at("2026-12-15T02:31:00Z") },
    { kind: "click", target: "section:about", at: at("2026-12-15T02:31:30Z") },
  ],
};

const older: VisitSummary = { ...browsing, id: "v3", startedAt: at("2026-12-10T15:00:00Z"), events: [] };

describe("VisitList", () => {
  it("groups Visits under their Brasília day, with each day's counts", () => {
    render(<VisitList visits={[engaged, browsing, older]} total={3} now={now} />);

    const days = screen.getAllByRole("region");
    expect(days.map((d) => within(d).getByRole("heading", { level: 3 }).textContent)).toEqual([
      "Today",
      "Yesterday",
      "Thu, 10 Dec",
    ]);
    expect(within(days[0]).getByText(/^1 Visit/)).toHaveTextContent(/^1 Visit · 1 Engaged$/);
    expect(within(days[1]).getByText(/^1 Visit/)).toHaveTextContent(/^1 Visit$/);
  });

  it("opens an Engaged Visit with its timeline, Brasília time first", () => {
    render(<VisitList visits={[engaged]} total={1} now={now} />);

    const visit = screen.getByRole("article");
    expect(within(visit).getByRole("heading", { level: 4 })).toHaveTextContent("09:00 · linkedin · mobile");
    expect(within(visit).getByText("09:00")).toHaveAttribute("title", "Tue, 15 Dec 2026 09:00 (Brasília)");
    expect(within(visit).getByText("Engaged")).toBeInTheDocument();
    expect(visit.querySelector("details")).toBeNull();
    expect(within(visit).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "+0:00Viewed en",
      "+0:42Clicked projects",
      "+3:05Clicked email-copy",
    ]);
  });

  it("names a Visit from the other Site by that Site", () => {
    render(<VisitList visits={[{ ...engaged, source: "site:melissa" }]} total={1} now={now} />);

    expect(within(screen.getByRole("article")).getByRole("heading", { level: 4 })).toHaveTextContent(
      "09:00 · Melissa's Site · mobile",
    );
  });

  it("folds any other Visit into one line that opens to its timeline", () => {
    render(<VisitList visits={[browsing]} total={1} now={now} />);

    const visit = screen.getByRole("article");
    const folded = visit.querySelector("details");
    expect(folded).not.toBeNull();
    expect(folded).not.toHaveAttribute("open");
    expect(within(visit).getByRole("heading", { level: 4 })).toHaveTextContent("23:30 · direct · desktop");
    expect(within(visit).getByText("2 Page Views, 1 section Click")).toBeInTheDocument();
    expect(within(visit).queryByText("Engaged")).not.toBeInTheDocument();
  });

  it("says how many it left out when capped", () => {
    render(<VisitList visits={[engaged, browsing]} total={120} now={now} />);

    expect(screen.getByText("Newest 2 of 120 Visits")).toBeInTheDocument();
  });

  it("says nothing about a cap when everything is listed", () => {
    render(<VisitList visits={[engaged]} total={1} now={now} />);

    expect(screen.queryByText(/Newest/)).not.toBeInTheDocument();
  });

  it("says so when the range had no Visits", () => {
    render(<VisitList visits={[]} total={0} now={now} />);

    expect(screen.getByText("Nothing in this range.")).toBeInTheDocument();
  });
});
