import { render, screen, within } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import type { MatheusLocale } from "@/types";
import type { SkillGroupView } from "@/lib/getResume";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import en from "@/i18n/matheus/en/common.json";
import ptBR from "@/i18n/matheus/pt-BR/common.json";
import { SkillsSection } from "./SkillsSection";

const { mockSkillGroups } = vi.hoisted(() => {
  const mockSkillGroups: SkillGroupView[] = [
    { category: "frontend", skills: ["Mock React", "Mock Vue"] },
    { category: "testing", skills: ["Mock Vitest"] },
  ];
  return { mockSkillGroups };
});

vi.mock("@/lib/getResume", () => ({
  getResume: () => ({ projects: [], skillGroups: mockSkillGroups }),
}));

function renderWithLocale(locale: MatheusLocale) {
  return render(
    <LocaleProvider locale={locale}>
      <SkillsSection />
    </LocaleProvider>,
  );
}

describe("SkillsSection", () => {
  describe("section title", () => {
    it("renders the section title in English", () => {
      renderWithLocale("en");
      expect(screen.getByText(en.sections.skills)).toBeInTheDocument();
    });

    it("renders the section title in Portuguese", () => {
      renderWithLocale("pt-BR");
      expect(screen.getByText(ptBR.sections.skills)).toBeInTheDocument();
    });
  });

  describe("category groups", () => {
    it("renders one group per skill group in the view, in order", () => {
      renderWithLocale("en");
      const section = screen.getByRole("region", { name: en.sections.skills });
      const groups = within(section).getAllByRole("region");

      expect(groups.map((g) => g.getAttribute("aria-label"))).toEqual([
        en.skills.categories.frontend,
        en.skills.categories.testing,
      ]);
    });

    it("shows English category titles in en", () => {
      renderWithLocale("en");
      expect(
        screen.getByRole("heading", { name: en.skills.categories.frontend }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("heading", { name: en.skills.categories.testing }),
      ).toBeInTheDocument();
    });

    it("shows Portuguese category titles in pt-BR", () => {
      renderWithLocale("pt-BR");
      expect(
        screen.getByRole("heading", { name: ptBR.skills.categories.frontend }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("heading", { name: ptBR.skills.categories.testing }),
      ).toBeInTheDocument();
      expect(
        screen.queryByText(en.skills.categories.testing),
      ).not.toBeInTheDocument();
    });

    it("renders each skill inside its own group", () => {
      renderWithLocale("en");
      const frontend = screen.getByRole("region", {
        name: en.skills.categories.frontend,
      });
      const testing = screen.getByRole("region", {
        name: en.skills.categories.testing,
      });

      expect(
        within(frontend)
          .getAllByRole("listitem")
          .map((li) => li.textContent),
      ).toEqual(["Mock React", "Mock Vue"]);
      expect(
        within(testing)
          .getAllByRole("listitem")
          .map((li) => li.textContent),
      ).toEqual(["Mock Vitest"]);
    });
  });
});
