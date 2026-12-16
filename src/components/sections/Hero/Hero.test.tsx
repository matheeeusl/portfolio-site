import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import type { MatheusLocale } from "@/types";
import type { PersonalInfoView } from "@/lib/getResume";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import en from "@/i18n/matheus/en/common.json";
import ptBR from "@/i18n/matheus/pt-BR/common.json";
import { Hero } from "./Hero";

const { mockPersonalInfo } = vi.hoisted(() => {
  const mockPersonalInfo = (locale: "en" | "pt-BR"): PersonalInfoView => ({
    name: "Mock Person",
    title: locale === "pt-BR" ? "Engenheiro de Testes" : "Test Engineer",
    location: "Mock City",
    address: { locality: "Mock City", region: "MC", country: "XX" },
    email: "mock@example.com",
    github: "https://github.com/mock-person",
    linkedin: "https://linkedin.com/in/mock-person",
    bio: "Mock bio",
  });
  return { mockPersonalInfo };
});

vi.mock("@/lib/getResume", () => ({
  getResume: (locale: MatheusLocale) => ({ personalInfo: mockPersonalInfo(locale) }),
}));

function renderWithLocale(locale: MatheusLocale) {
  return render(
    <LocaleProvider locale={locale}>
      <Hero />
    </LocaleProvider>,
  );
}

describe("Hero", () => {
  it("renders the developer name", () => {
    renderWithLocale("en");

    expect(screen.getByRole("heading", { level: 1, name: "Mock Person" })).toBeInTheDocument();
  });

  it("renders the job title in English", () => {
    renderWithLocale("en");

    expect(screen.getByText("Test Engineer")).toBeInTheDocument();
  });

  it("renders the job title in Portuguese", () => {
    renderWithLocale("pt-BR");

    expect(screen.getByText("Engenheiro de Testes")).toBeInTheDocument();
  });

  it("renders the tagline in English", () => {
    renderWithLocale("en");

    expect(screen.getByText(en.hero.tagline)).toBeInTheDocument();
  });

  it("renders the tagline in Portuguese", () => {
    renderWithLocale("pt-BR");

    expect(screen.getByText(ptBR.hero.tagline)).toBeInTheDocument();
  });

  it("renders the stats grid in English", () => {
    renderWithLocale("en");

    expect(screen.getByText(en.hero.stats.years)).toBeInTheDocument();
    expect(screen.getByText(en.hero.stats.projects)).toBeInTheDocument();
    expect(screen.getByText(en.hero.stats.languages)).toBeInTheDocument();
  });

  it("renders the stats grid in Portuguese", () => {
    renderWithLocale("pt-BR");

    expect(screen.getByText(ptBR.hero.stats.years)).toBeInTheDocument();
    expect(screen.getByText(ptBR.hero.stats.projects)).toBeInTheDocument();
    expect(screen.getByText(ptBR.hero.stats.languages)).toBeInTheDocument();
  });

  it("renders a CTA button", () => {
    renderWithLocale("en");
    expect(screen.getByRole("link", { name: en.hero.cta })).toBeInTheDocument();
  });

  it("CTA links to projects section", () => {
    renderWithLocale("en");
    expect(screen.getByRole("link", { name: en.hero.cta })).toHaveAttribute("href", "#projects");
  });

  it("renders the profile photo", () => {
    renderWithLocale("en");
    const img = screen.getByRole("img", { name: "Mock Person" });
    expect(img).toBeInTheDocument();
  });
});
