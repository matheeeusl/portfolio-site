import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import MelissaHome from "./page";
import { localeUrl } from "@/lib/site";

vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/data/melissa", () => ({
  melissa: {
    name: { first: "Ana Maria", last: "Souza Lima" },
    status: { kind: "available" },
    catalog: [
      { id: "catarinense", callNumber: "027.8", years: { start: 2026 } },
      { id: "masc", callNumber: "069" },
    ],
    education: [
      { id: "libraryScience", callNumber: "020.711", year: 2020 },
      { id: "libraryManagement", callNumber: "025.1" },
    ],
    shelf: ["storytelling", "pergamum", "cakeMaking"],
    collections: [{ id: "clarinet", callNumber: "788.62" }],
    contact: {
      email: "ana@example.com",
      linkedin: { url: "https://www.linkedin.com/in/ana/", handle: "ana" },
      instagram: { url: "https://www.instagram.com/ana/", handle: "@ana" },
    },
    authorityHeading: "Souza, Ana Maria Lima, 1990-",
  },
}));

async function renderPage(locale: string) {
  render(await MelissaHome({ params: Promise.resolve({ locale }) }));
}

describe("Melissa's home page", () => {
  it("opens the main content with her hero, named by her name", async () => {
    await renderPage("pt-BR");

    const heading = screen.getByRole("heading", {
      level: 1,
      name: "Ana Maria Souza Lima",
    });
    expect(screen.getByRole("main")).toContainElement(heading);
  });

  it.each([
    ["pt-BR", /^Bibliotecária e educadora\./],
    ["en", /^Librarian and educator\./],
    ["es", /^Bibliotecaria y educadora\./],
  ])("introduces her in %s", async (locale, lead) => {
    await renderPage(locale);

    expect(screen.getByText(lead)).toBeInTheDocument();
  });

  it("marks the main content as the skip-link target", async () => {
    await renderPage("en");

    expect(screen.getByRole("main")).toHaveAttribute("id", "content");
  });

  it("opens with her header, in the page's language", async () => {
    await renderPage("es");

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ES" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("follows the hero with her About section", async () => {
    await renderPage("en");

    expect(screen.getByRole("main")).toContainElement(
      screen.getByRole("region", { name: "About" }),
    );
  });

  it("follows About with her Catalog", async () => {
    await renderPage("en");

    expect(screen.getByRole("main")).toContainElement(
      screen.getByRole("region", { name: "Catalog" }),
    );
  });

  it("follows the Catalog with her Education", async () => {
    await renderPage("en");

    expect(screen.getByRole("main")).toContainElement(
      screen.getByRole("region", { name: "Education" }),
    );
  });

  it("follows Education with her Shelf", async () => {
    await renderPage("en");

    expect(screen.getByRole("main")).toContainElement(
      screen.getByRole("region", { name: "Skills" }),
    );
  });

  it("follows the Shelf with her Special Collections", async () => {
    await renderPage("en");

    expect(screen.getByRole("main")).toContainElement(
      screen.getByRole("region", { name: "Special Collections" }),
    );
  });

  it("ends with the Circulation desk, then her footer", async () => {
    await renderPage("en");

    expect(screen.getByRole("main")).toContainElement(
      screen.getByRole("region", { name: "Borrow my expertise" }),
    );
    expect(screen.getByRole("contentinfo")).toHaveTextContent(
      "Souza, Ana Maria Lima, 1990- — 020.92",
    );
  });

  it("describes her as a schema.org Person married to the Owner", async () => {
    await renderPage("en");

    const script = document.querySelector('script[type="application/ld+json"]');
    const person = JSON.parse(script?.textContent ?? "{}");
    expect(person).toMatchObject({
      "@type": "Person",
      name: "Ana Maria Souza Lima",
      jobTitle: "Librarian and educator",
      spouse: { "@type": "Person", url: localeUrl("en") },
    });
  });
});
