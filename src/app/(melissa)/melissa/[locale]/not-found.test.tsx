import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import MelissaNotFound from "./not-found";

const navigation = vi.hoisted(() => ({ locale: "es" }));

vi.mock("next/navigation", () => ({
  useParams: () => ({ locale: navigation.locale }),
}));

describe("Melissa's Site 404 stub", () => {
  it("says the page was not found, in the page's locale", () => {
    navigation.locale = "es";
    render(<MelissaNotFound />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Página no encontrada" }),
    ).toBeInTheDocument();
  });

  it("links to her home page in that locale", () => {
    navigation.locale = "en";
    render(<MelissaNotFound />);

    expect(screen.getByRole("link", { name: "Go to the home page" })).toHaveAttribute(
      "href",
      "/melissa/en",
    );
  });

  it("falls back to her default locale when the locale is unknown", () => {
    navigation.locale = "fr";
    render(<MelissaNotFound />);

    expect(screen.getByRole("link", { name: "Ir para a página inicial" })).toHaveAttribute(
      "href",
      "/melissa/pt-BR",
    );
  });
});
