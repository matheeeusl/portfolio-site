import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import MelissaNotFound from "./not-found";

const navigation = vi.hoisted(() => ({ locale: "es" }));

vi.mock("next/navigation", () => ({
  useParams: () => ({ locale: navigation.locale }),
}));

describe("Melissa's Card Catalog 404", () => {
  it.each([
    ["pt-BR", "Este item não está no catálogo"],
    ["en", "This item is not in the catalog"],
    ["es", "Este ejemplar no está en el catálogo"],
  ])("says the item is not in the catalog, in %s", (locale, heading) => {
    navigation.locale = locale;
    render(<MelissaNotFound />);

    expect(
      screen.getByRole("heading", { level: 1, name: heading }),
    ).toBeInTheDocument();
  });

  it("is an index card without a call number", () => {
    navigation.locale = "en";
    const { container } = render(<MelissaNotFound />);

    expect(screen.getByText("404 · No call number")).toBeInTheDocument();
    expect(container.querySelector("[data-punch-hole]")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("names the browser tab in the page's language", () => {
    navigation.locale = "pt-BR";
    render(<MelissaNotFound />);

    expect(document.title).toBe("Item não encontrado | Melissa Laureano");
  });

  it("links back to her catalog in that locale", () => {
    navigation.locale = "en";
    render(<MelissaNotFound />);

    expect(
      screen.getByRole("link", { name: "Back to the catalog" }),
    ).toHaveAttribute("href", "/melissa/en");
  });

  it("falls back to her default locale when the locale is unknown", () => {
    navigation.locale = "fr";
    render(<MelissaNotFound />);

    expect(
      screen.getByRole("link", { name: "Voltar ao catálogo" }),
    ).toHaveAttribute("href", "/melissa/pt-BR");
  });
});
