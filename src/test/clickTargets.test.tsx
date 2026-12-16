import { fireEvent, render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import type { MatheusLocale } from "@/types";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import { parseClickTarget } from "@/lib/analytics/clickTarget";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero/Hero";
import { About } from "@/components/sections/About/About";
import { ExperienceSection } from "@/components/sections/Experience/ExperienceSection";
import { ProjectsSection } from "@/components/sections/Projects/ProjectsSection";
import { SkillsSection } from "@/components/sections/Skills/SkillsSection";
import { VolunteerSection } from "@/components/sections/Volunteer/VolunteerSection";

// Uses the real resume on purpose (an exception to CLAUDE.md's rule against
// real data as an oracle): it checks that what the page renders and what the
// server accepts agree, whatever the data is, not any particular value.
function renderHomePage(locale: MatheusLocale) {
  render(
    <LocaleProvider locale={locale}>
      <Header />
      <main>
        <Hero />
        <About />
        <ExperienceSection />
        <ProjectsSection />
        <SkillsSection />
        <VolunteerSection />
      </main>
      <Footer />
    </LocaleProvider>,
  );
  // The contact dropdown only renders its links when open.
  fireEvent.click(screen.getByTestId("contact-btn"));
}

describe.each<MatheusLocale>(["en", "pt-BR"])("Click Targets on the %s home page", (locale) => {
  it("marks only Click Targets the server accepts", () => {
    renderHomePage(locale);

    const keys = [...document.querySelectorAll("[data-click-target]")].map((element) =>
      element.getAttribute("data-click-target"),
    );

    expect(keys.length).toBeGreaterThan(0);
    for (const key of keys) {
      expect(parseClickTarget("matheus", key ?? ""), `${key} is not a Click Target`).not.toBeNull();
    }
  });

  it("marks every link on the page", () => {
    renderHomePage(locale);

    const unmarked = [...document.querySelectorAll("a")]
      .filter((link) => !link.hasAttribute("data-click-target"))
      .map((link) => link.getAttribute("href"));

    expect(unmarked).toEqual([]);
  });

  it("marks Copy email and every way to open a project's details", () => {
    renderHomePage(locale);

    expect(screen.getByTestId("contact-dropdown-copy")).toHaveAttribute(
      "data-click-target",
      "contact:email-copy",
    );
    const detailOpeners = document.querySelectorAll(
      '[data-testid^="description-toggle-"], article [role="button"]',
    );
    expect(detailOpeners.length).toBeGreaterThan(0);
    for (const opener of detailOpeners) {
      expect(opener.getAttribute("data-click-target")).toMatch(/^project:.+:details$/);
    }
  });
});
