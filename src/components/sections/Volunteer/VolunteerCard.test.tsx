import { render, screen, within } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import type { VolunteerView } from "@/lib/getResume";
import { VolunteerCard } from "./VolunteerCard";

const entry: VolunteerView = {
  id: "vol-test",
  organization: "Test Org",
  role: "Test Role",
  description: "Test description.",
};

describe("VolunteerCard", () => {
  it("renders the organization, role and description", () => {
    render(<VolunteerCard entry={entry} index={0} />);
    const card = screen.getByTestId("volunteer-vol-test");

    expect(within(card).getByText("Test Org")).toBeInTheDocument();
    expect(within(card).getByText("Test Role")).toBeInTheDocument();
    expect(within(card).getByText("Test description.")).toBeInTheDocument();
  });
});
