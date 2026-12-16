import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import type { Dashboard as DashboardData } from "@/lib/backstage/readDashboard";
import type { VisitSummary } from "@/lib/backstage/readVisits";
import { Dashboard } from "./Dashboard";

// Tue 15 Dec 2026, 16:00 in Brasília.
const now = new Date("2026-12-15T19:00:00Z");

const data: DashboardData = {
  visitsPerDay: [
    { day: "2026-12-14", visits: 3, engaged: 1 },
    { day: "2026-12-15", visits: 2, engaged: 1 },
  ],
  sources: [
    { source: "linkedin", visits: 3, engaged: 2 },
    { source: "direct", visits: 2, engaged: 0 },
  ],
  clicks: [{ group: "contact", targets: [{ key: "contact:email-copy", count: 1 }] }],
  pageViewsPerLocale: [{ key: "en", count: 6 }],
  visitsPerDeviceClass: [{ key: "mobile", count: 5 }],
  botViews: 17,
  lastVisitAt: new Date("2026-12-15T16:00:00Z"),
};

const visit: VisitSummary = {
  id: "v1",
  source: "linkedin",
  deviceClass: "mobile",
  startedAt: new Date("2026-12-15T16:00:00Z"),
  events: [{ kind: "page-view", locale: "en", at: new Date("2026-12-15T16:00:00Z") }],
};

describe("Dashboard", () => {
  it("leads with the last Visit and the range's totals", () => {
    render(<Dashboard site="matheus" data={data} visits={[visit]} range="7d" view="breakdown" now={now} />);

    expect(screen.getByTestId("headline")).toHaveTextContent("Last Visit 3 h ago · 5 Visits · 2 Engaged");
  });

  it("opens on the Breakdown: the chart, Sources, Clicks and small print", () => {
    render(<Dashboard site="matheus" data={data} visits={[visit]} range="7d" view="breakdown" now={now} />);

    expect(screen.getByRole("region", { name: "Visits per day" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Sources" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Clicks" })).toBeInTheDocument();
    expect(screen.getByTestId("small-print")).toHaveTextContent("17 Bot Views on the whole domain (both Sites), not counted");
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
  });

  it("shows the Visits on their tab, with the range's total for the cap", () => {
    render(<Dashboard site="matheus" data={data} visits={[visit]} range="7d" view="visits" now={now} />);

    expect(screen.getByRole("link", { name: "Visits (5)" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("article")).toHaveTextContent("13:00 · linkedin · mobile");
    expect(screen.getByText("Newest 1 of 5 Visits")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Visits per day" })).not.toBeInTheDocument();
  });

  it("keeps the Source filter in every link", () => {
    render(<Dashboard site="matheus" data={data} visits={[]} range="30d" source="linkedin" view="breakdown" now={now} />);

    expect(screen.getByRole("link", { name: "Source: linkedin, remove filter" })).toHaveAttribute("href", "/backstage?range=30d");
    expect(screen.getByRole("link", { name: "Visits (5)" })).toHaveAttribute(
      "href",
      "/backstage?range=30d&source=linkedin&view=visits",
    );
  });
});
