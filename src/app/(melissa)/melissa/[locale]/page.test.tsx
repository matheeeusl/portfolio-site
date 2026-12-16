import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import MelissaHome from "./page";

vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn() }),
}));

async function renderPage(locale: string) {
  render(await MelissaHome({ params: Promise.resolve({ locale }) }));
}

describe("Melissa's Site placeholder page", () => {
  it("names her", async () => {
    await renderPage("pt-BR");

    expect(
      screen.getByRole("heading", { level: 1, name: "Melissa Laureano" }),
    ).toBeInTheDocument();
  });

  it.each([
    ["pt-BR", "Este site está em construção."],
    ["en", "This site is under construction."],
    ["es", "Este sitio está en construcción."],
  ])("says the site is coming in %s", async (locale, text) => {
    await renderPage(locale);

    expect(screen.getByText(text)).toBeInTheDocument();
  });

  it("marks the main content as the skip-link target", async () => {
    await renderPage("en");

    expect(screen.getByRole("main")).toHaveAttribute("id", "content");
  });

  it("opens with her header, in the page's language", async () => {
    await renderPage("es");

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ES" })).toHaveAttribute("aria-pressed", "true");
  });
});
