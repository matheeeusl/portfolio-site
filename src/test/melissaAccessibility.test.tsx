import { render, fireEvent, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { axe } from "vitest-axe";
import type { MelissaLocale } from "@/types";
import { Header } from "@/components/melissa/Header";
import { Hero } from "@/components/melissa/Hero";
import { About } from "@/components/melissa/About";
import { Catalog } from "@/components/melissa/Catalog";
import { Education } from "@/components/melissa/Education";
import { Shelf } from "@/components/melissa/Shelf";
import { SpecialCollections } from "@/components/melissa/SpecialCollections";
import { CirculationDesk } from "@/components/melissa/CirculationDesk";
import { Footer } from "@/components/melissa/Footer";
import MelissaNotFound from "@/app/(melissa)/melissa/[locale]/not-found";

// Controlled data: a portrait and a status with a place, so every branch the
// hero renders is checked. Her sections join this page as they are built.
vi.mock("@/data/melissa", () => ({
  melissa: {
    name: { first: "Ana Maria", last: "Souza Lima" },
    status: { kind: "checkedOut", place: "City Library" },
    catalog: [
      { id: "catarinense", callNumber: "027.8", years: { start: 2026 } },
      { id: "masc", callNumber: "069" },
    ],
    education: [
      { id: "libraryScience", callNumber: "020.711", year: 2020 },
      { id: "libraryManagement", callNumber: "025.1" },
    ],
    shelf: ["storytelling", "pergamum", "cakeMaking"],
    collections: [
      { id: "clarinet", callNumber: "788.62" },
      { id: "church", callNumber: "268" },
    ],
    contact: {
      email: "ana@example.com",
      linkedin: { url: "https://www.linkedin.com/in/ana/", handle: "ana" },
      instagram: { url: "https://www.instagram.com/ana/", handle: "@ana" },
    },
    authorityHeading: "Souza, Ana Maria Lima, 1990-",
    portrait: { src: "/melissa/mock.jpg", width: 800, height: 800 },
  },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useParams: () => ({ locale: "en" }),
}));

function renderPage(locale: MelissaLocale) {
  return render(
    <>
      <Header locale={locale} />
      <main id="content">
        <Hero locale={locale} />
        <About locale={locale} />
        <Catalog locale={locale} />
        <Education locale={locale} />
        <Shelf locale={locale} />
        <SpecialCollections locale={locale} />
        <CirculationDesk locale={locale} />
      </main>
      <Footer />
    </>,
  );
}

const wcagAA = {
  runOnly: {
    type: "tag" as const,
    values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
  },
};

describe("Accessibility of Melissa's Site (WCAG AA)", () => {
  it.each(["pt-BR", "en", "es"] as const)(
    "has no violations in %s",
    async (locale) => {
      const { container } = renderPage(locale);

      expect(await axe(container, wcagAA)).toHaveNoViolations();
    },
    15000,
  );

  it("has no violations with the phone menu open", async () => {
    const { container } = renderPage("en");
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));

    expect(await axe(container, wcagAA)).toHaveNoViolations();
  }, 15000);

  it("has no violations on her 404", async () => {
    const { container } = render(<MelissaNotFound />);

    expect(await axe(container, wcagAA)).toHaveNoViolations();
  }, 15000);
});
