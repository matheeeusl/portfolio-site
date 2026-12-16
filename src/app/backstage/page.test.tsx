import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Dashboard } from "@/lib/backstage/readDashboard";

const { ownerAccess, readDashboard, readVisits, notFound } = vi.hoisted(() => ({
  ownerAccess: vi.fn(),
  readDashboard: vi.fn(),
  readVisits: vi.fn(),
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));
vi.mock("@/lib/backstage/ownerAccess", () => ({ ownerAccess }));
vi.mock("@/lib/backstage/readDashboard", () => ({ readDashboard }));
vi.mock("@/lib/backstage/readVisits", () => ({ readVisits }));
vi.mock("next/navigation", () => ({ notFound }));
vi.mock("@/auth", () => ({ signIn: vi.fn(), signOut: vi.fn() }));

import BackstagePage from "./page";

const empty: Dashboard = {
  visitsPerDay: [{ day: "2026-12-15", visits: 0, engaged: 0 }],
  sources: [],
  clicks: [],
  pageViewsPerLocale: [],
  visitsPerDeviceClass: [],
  botViews: 0,
  lastVisitAt: null,
};

async function renderPage(searchParams: Record<string, string | string[]> = {}) {
  render(await BackstagePage({ searchParams: Promise.resolve(searchParams) }));
}

describe("Backstage page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    readDashboard.mockResolvedValue(empty);
    readVisits.mockResolvedValue([]);
  });

  it("asks to sign in when nobody is signed in, reading nothing", async () => {
    ownerAccess.mockResolvedValue("sign-in");

    await renderPage();

    expect(screen.getByRole("button", { name: "Sign in with GitHub" })).toBeInTheDocument();
    expect(readDashboard).not.toHaveBeenCalled();
    expect(readVisits).not.toHaveBeenCalled();
  });

  it("is not found for anyone but the Owner, reading nothing", async () => {
    ownerAccess.mockResolvedValue("not-found");

    await expect(renderPage()).rejects.toThrow("NEXT_NOT_FOUND");
    expect(readDashboard).not.toHaveBeenCalled();
  });

  it("shows the Owner the dashboard for the range and Source in the URL", async () => {
    ownerAccess.mockResolvedValue("dashboard");

    await renderPage({ range: "30d", source: "linkedin" });

    const query = { range: expect.objectContaining({ key: "30d" }), site: "matheus", source: "linkedin" };
    expect(readDashboard).toHaveBeenCalledWith(query);
    expect(readVisits).toHaveBeenCalledWith(query);
    expect(screen.getByRole("heading", { level: 1, name: "Backstage" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Source: linkedin, remove filter" })).toBeInTheDocument();
  });

  it("opens on the Breakdown", async () => {
    ownerAccess.mockResolvedValue("dashboard");

    await renderPage();

    expect(screen.getByRole("link", { name: "Breakdown" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("region", { name: "Visits per day" })).toBeInTheDocument();
  });

  it("shows the Visits tab for view=visits", async () => {
    ownerAccess.mockResolvedValue("dashboard");

    await renderPage({ view: "visits" });

    expect(screen.getByRole("link", { name: "Visits (0)" })).toHaveAttribute("aria-current", "page");
    expect(screen.queryByRole("region", { name: "Visits per day" })).not.toBeInTheDocument();
  });

  it("reads the Owner's Site, all Sources and the default range when the URL has none", async () => {
    ownerAccess.mockResolvedValue("dashboard");

    await renderPage();

    const query = { range: expect.objectContaining({ key: "7d" }), site: "matheus", source: undefined };
    expect(readDashboard).toHaveBeenCalledWith(query);
    expect(readVisits).toHaveBeenCalledWith(query);
    expect(screen.getByRole("link", { name: "Matheus" })).toHaveAttribute("aria-current", "page");
  });

  it("shows Melissa's Site for site=melissa", async () => {
    ownerAccess.mockResolvedValue("dashboard");

    await renderPage({ site: "melissa" });

    expect(readDashboard).toHaveBeenCalledWith(expect.objectContaining({ site: "melissa" }));
    expect(readVisits).toHaveBeenCalledWith(expect.objectContaining({ site: "melissa" }));
    expect(screen.getByRole("link", { name: "Melissa" })).toHaveAttribute("aria-current", "page");
  });

  it("falls back to the Owner's Site for an unknown site", async () => {
    ownerAccess.mockResolvedValue("dashboard");

    await renderPage({ site: "nobody" });

    expect(readDashboard).toHaveBeenCalledWith(expect.objectContaining({ site: "matheus" }));
  });

  it("uses the first Source when the param is repeated", async () => {
    ownerAccess.mockResolvedValue("dashboard");

    await renderPage({ source: ["linkedin", "x"] });

    expect(readVisits).toHaveBeenCalledWith(expect.objectContaining({ source: "linkedin" }));
  });
});
