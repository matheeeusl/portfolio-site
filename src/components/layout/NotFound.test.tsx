import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import type { Locale } from "@/types";
import { NotFound } from "./NotFound";

const { mockNotFound } = vi.hoisted(() => {
  const mockNotFound = (locale: Locale) => ({
    heading: `Mock heading (${locale})`,
    description: `Mock description (${locale})`,
    languages: `Mock languages (${locale})`,
  });
  return { mockNotFound };
});

vi.mock("@/i18n/getDictionary", () => ({
  getDictionary: (locale: Locale) => ({ notFound: mockNotFound(locale) }),
}));

describe("NotFound", () => {
  it("shows the not-found heading in the given locale", () => {
    render(<NotFound locale="pt-BR" />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Mock heading (pt-BR)" }),
    ).toBeInTheDocument();
  });

  it("explains that the page does not exist", () => {
    render(<NotFound locale="en" />);

    expect(screen.getByText("Mock description (en)")).toBeInTheDocument();
  });

  it("links to the home page of every locale", () => {
    render(<NotFound locale="pt-BR" />);

    const nav = screen.getByRole("navigation", {
      name: "Mock languages (pt-BR)",
    });
    const hrefs = Array.from(nav.querySelectorAll("a")).map((link) =>
      link.getAttribute("href"),
    );

    expect(hrefs).toEqual(["/matheus/en", "/matheus/pt-BR"]);
  });

  it("names each locale link by its language", () => {
    render(<NotFound locale="pt-BR" />);

    expect(screen.getByRole("link", { name: "English" })).toHaveAttribute(
      "href",
      "/matheus/en",
    );
    expect(screen.getByRole("link", { name: "Português" })).toHaveAttribute(
      "href",
      "/matheus/pt-BR",
    );
  });
});
