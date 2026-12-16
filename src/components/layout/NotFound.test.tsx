import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import type { MatheusLocale } from "@/types";
import { NotFound } from "./NotFound";

const { mockNotFound } = vi.hoisted(() => {
  const mockNotFound = (locale: MatheusLocale) => ({
    heading: `Mock heading (${locale})`,
    description: `Mock description (${locale})`,
    sites: `Mock sites (${locale})`,
  });
  return { mockNotFound };
});

vi.mock("@/i18n/getDictionary", () => ({
  getDictionary: (_site: "matheus", locale: MatheusLocale) => ({
    notFound: mockNotFound(locale),
  }),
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

  it("links to the home page of both Sites", () => {
    render(<NotFound locale="pt-BR" />);

    const nav = screen.getByRole("navigation", {
      name: "Mock sites (pt-BR)",
    });
    const hrefs = Array.from(nav.querySelectorAll("a")).map((link) =>
      link.getAttribute("href"),
    );

    expect(hrefs).toEqual(["/matheus/pt-BR", "/melissa/pt-BR"]);
  });

  it("names each Site link by its person", () => {
    render(<NotFound locale="pt-BR" />);

    expect(
      screen.getByRole("link", { name: "Matheus Laureano" }),
    ).toHaveAttribute("href", "/matheus/pt-BR");
    expect(
      screen.getByRole("link", { name: "Melissa Laureano" }),
    ).toHaveAttribute("href", "/melissa/pt-BR");
  });
});
