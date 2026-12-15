import { render, screen, within } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import type { Dashboard as DashboardData } from "@/lib/backstage/readDashboard";
import { Dashboard } from "./Dashboard";

const data: DashboardData = {
  pageViewsPerDay: [
    { day: "2026-12-14", count: 3 },
    { day: "2026-12-15", count: 1 },
  ],
  pageViewsPerLocale: [
    { key: "en", count: 3 },
    { key: "pt-BR", count: 1 },
  ],
  pageViewsPerDeviceClass: [{ key: "mobile", count: 4 }],
  sources: [
    { source: "linkedin", visits: 3, visitsWithClick: 2 },
    { source: "direct", visits: 1, visitsWithClick: 0 },
  ],
  clicks: [
    { group: "project", targets: [{ key: "project:shop:repo", count: 2 }] },
    { group: "contact", targets: [{ key: "contact:email-copy", count: 1 }] },
  ],
  botViews: 17,
};

function section(name: string) {
  return screen.getByRole("region", { name });
}

describe("Dashboard", () => {
  it("shows Page Views per day, locale and Device Class", () => {
    render(<Dashboard data={data} visits={[]} range="30d" />);

    expect(within(section("Page Views per day")).getByText("4 Page Views")).toBeInTheDocument();
    expect(within(section("Locales")).getAllByRole("listitem").map((li) => li.textContent)).toEqual(["en3", "pt-BR1"]);
    expect(within(section("Device Classes")).getByRole("listitem")).toHaveTextContent("mobile4");
  });

  it("shows Visits per Source, and those with a Click, leaving out Sources without one", () => {
    render(<Dashboard data={data} visits={[]} range="30d" />);

    const sources = section("Sources");
    expect(within(sources).getByRole("list", { name: "Visits per Source" }).textContent).toBe("linkedin3direct1");
    expect(within(sources).getByRole("list", { name: "Visits with a Click per Source" }).textContent).toBe("linkedin2");
  });

  it("scales Visits with a Click to the busiest Source's Visits, so the two lists compare", () => {
    render(<Dashboard data={data} visits={[]} range="30d" />);

    const list = within(section("Sources")).getByRole("list", { name: "Visits with a Click per Source" });
    expect(within(list).getByTestId("bar").style.width).toBe(`${(2 / 3) * 100}%`);
  });

  it("shows Clicks per group, naming targets without the group", () => {
    render(<Dashboard data={data} visits={[]} range="30d" />);

    const clicks = section("Clicks");
    expect(within(clicks).getByRole("list", { name: "Projects" }).textContent).toBe("shop:repo2");
    expect(within(clicks).getByRole("list", { name: "Contact" }).textContent).toBe("email-copy1");
    expect(within(clicks).queryByRole("list", { name: "Sections" })).not.toBeInTheDocument();
  });

  it("says so when the range has no Clicks", () => {
    render(<Dashboard data={{ ...data, clicks: [] }} visits={[]} range="30d" />);

    expect(within(section("Clicks")).getByText("Nothing in this range.")).toBeInTheDocument();
  });

  it("shows the Bot View count", () => {
    render(<Dashboard data={data} visits={[]} range="30d" />);

    expect(within(section("Bot Views")).getByText("17")).toBeInTheDocument();
  });

  it("offers the range's Sources as filters and lists the Visits", () => {
    render(<Dashboard data={data} visits={[]} range="7d" source="linkedin" />);

    expect(screen.getByRole("link", { name: "direct" })).toHaveAttribute("href", "/backstage?range=7d&source=direct");
    expect(within(section("Visits from linkedin")).getByText("No Visits in this range.")).toBeInTheDocument();
  });

  it("titles the Visits list without a filter", () => {
    render(<Dashboard data={data} visits={[]} range="30d" />);

    expect(section("Latest Visits")).toBeInTheDocument();
  });
});
