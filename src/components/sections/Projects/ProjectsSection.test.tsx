import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import type { MatheusLocale } from "@/types";
import type { ProjectView } from "@/lib/getResume";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import en from "@/i18n/matheus/en/common.json";
import ptBR from "@/i18n/matheus/pt-BR/common.json";
import { ProjectsSection } from "./ProjectsSection";

const { mockProjects } = vi.hoisted(() => {
  const descriptions: Record<string, Record<"en" | "pt-BR", string>> = {
    "mock-proj-with-image": {
      en: "Alpha English description",
      "pt-BR": "Descrição alfa em português",
    },
    "mock-proj-without-image": {
      en: "Beta English description\n\nBeta second paragraph",
      "pt-BR": "Descrição beta em português",
    },
  };

  const mockProjects = (locale: "en" | "pt-BR"): ProjectView[] => [
    {
      id: "mock-proj-with-image",
      title: "Mock Project Alpha",
      description: descriptions["mock-proj-with-image"][locale],
      technologies: ["React", "TypeScript"],
      githubUrl: "https://github.com/mock/alpha",
      liveUrl: "https://alpha.example.com",
      imageUrl: "/alpha.jpg",
      featured: true,
      wip: true,
    },
    {
      id: "mock-proj-without-image",
      title: "Mock Project Beta",
      description: descriptions["mock-proj-without-image"][locale],
      technologies: ["Vue", "JavaScript"],
      githubUrl: "https://github.com/mock/beta",
      featured: false,
      wip: false,
    },
  ];

  return { mockProjects };
});

vi.mock("@/lib/getResume", () => ({
  getResume: (locale: MatheusLocale) => ({ projects: mockProjects(locale) }),
}));

const visibleProjects = mockProjects("en");
const visibleProjectsPt = mockProjects("pt-BR");

function renderWithLocale(locale: "en" | "pt-BR") {
  return render(
    <LocaleProvider locale={locale}>
      <ProjectsSection />
    </LocaleProvider>,
  );
}

describe("ProjectsSection", () => {
  describe("section title", () => {
    it("renders the section title in English", () => {
      renderWithLocale("en");

      expect(screen.getByText(en.sections.projects)).toBeInTheDocument();
    });

    it("renders the section title in Portuguese", () => {
      renderWithLocale("pt-BR");

      expect(screen.getByText(ptBR.sections.projects)).toBeInTheDocument();
    });
  });

  describe("project cards", () => {
    it("renders one card per project in the resume view", () => {
      renderWithLocale("en");

      expect(screen.getAllByRole("article")).toHaveLength(
        visibleProjects.length,
      );
    });

    it("renders all project titles", () => {
      renderWithLocale("en");

      for (const project of visibleProjects) {
        expect(screen.getByText(project.title)).toBeInTheDocument();
      }
    });

    it("renders all project descriptions in English", () => {
      renderWithLocale("en");

      for (const project of visibleProjects) {
        expect(
          screen.getByText(project.description.replace(/\s+/g, " ")),
        ).toBeInTheDocument();
      }
    });

    it("renders all project descriptions in Portuguese", () => {
      renderWithLocale("pt-BR");

      for (const project of visibleProjectsPt) {
        expect(screen.getByText(project.description)).toBeInTheDocument();
      }
    });

    it("renders a GitHub link for each project", () => {
      renderWithLocale("en");

      const githubLinks = screen.getAllByRole("link", {
        name: new RegExp(en.projects.viewCode, "i"),
      });

      expect(githubLinks).toHaveLength(visibleProjects.length);
    });

    it("each GitHub link points to the correct URL", () => {
      renderWithLocale("en");

      const githubLinks = screen.getAllByRole("link", {
        name: new RegExp(en.projects.viewCode, "i"),
      });

      githubLinks.forEach((link, index) => {
        expect(link).toHaveAttribute("href", visibleProjects[index].githubUrl);
      });
    });

    it("renders a live link only for projects that have one", () => {
      renderWithLocale("en");

      const projectsWithLive = visibleProjects.filter((p) => p.liveUrl);

      const liveLinks = screen.getAllByRole("link", {
        name: new RegExp(en.projects.viewLive, "i"),
      });

      expect(liveLinks).toHaveLength(projectsWithLive.length);
    });

    it("each live link points to the correct URL", () => {
      renderWithLocale("en");

      const projectsWithLive = visibleProjects.filter((p) => p.liveUrl);

      const liveLinks = screen.getAllByRole("link", {
        name: new RegExp(en.projects.viewLive, "i"),
      });

      liveLinks.forEach((link, index) => {
        expect(link).toHaveAttribute("href", projectsWithLive[index].liveUrl);
      });
    });

    it("renders all technology tags for each project", () => {
      renderWithLocale("en");

      for (const project of visibleProjects) {
        for (const tech of project.technologies) {
          expect(screen.getAllByText(tech).length).toBeGreaterThan(0);
        }
      }
    });
  });

  describe("project images", () => {
    it("renders an img for projects that have imageUrl", () => {
      renderWithLocale("en");

      const projectsWithImage = visibleProjects.filter((p) => p.imageUrl);
      const images = screen.getAllByRole("img");

      expect(images.length).toBeGreaterThanOrEqual(projectsWithImage.length);
    });

    it("renders a fallback placeholder for projects without imageUrl", () => {
      renderWithLocale("en");

      const projectsWithoutImage = visibleProjects.filter((p) => !p.imageUrl);
      const fallbacks = screen.getAllByTestId("project-image-fallback");

      expect(fallbacks).toHaveLength(projectsWithoutImage.length);
    });
  });

  describe("WIP badge", () => {
    it("renders a WIP badge for projects with wip: true", () => {
      renderWithLocale("en");

      const wipProject = visibleProjects.find((p) => p.wip)!;
      const wipCard = screen
        .getAllByRole("article")
        .find((card) => within(card).queryByText(wipProject.title))!;

      expect(within(wipCard).getByText(en.projects.wip)).toBeInTheDocument();
    });

    it("does not render a WIP badge for projects without wip flag", () => {
      renderWithLocale("en");

      const nonWipProject = visibleProjects.find((p) => !p.wip)!;
      const cards = screen.getAllByRole("article");
      const nonWipCard = cards.find((card) =>
        within(card).queryByText(nonWipProject.title),
      )!;

      expect(
        within(nonWipCard).queryByText(en.projects.wip),
      ).not.toBeInTheDocument();
    });

    it("renders WIP badge in Portuguese", () => {
      renderWithLocale("pt-BR");

      expect(screen.getAllByText(ptBR.projects.wip)).toHaveLength(
        visibleProjectsPt.filter((p) => p.wip).length,
      );
    });

    it("shows WIP badge in the modal header for wip projects", async () => {
      const user = userEvent.setup();
      renderWithLocale("en");

      const wipProject = visibleProjects.find((p) => p.wip)!;
      await user.click(
        screen.getByTestId(`description-toggle-${wipProject.id}`),
      );

      const modal = screen.getByRole("dialog");
      expect(within(modal).getByText(en.projects.wip)).toBeInTheDocument();
    });
  });

  describe("description modal", () => {
    it("opens a modal with the full description when clicking the description area", async () => {
      const user = userEvent.setup();
      renderWithLocale("en");

      const firstProject = visibleProjects[0];
      const descriptionButton = screen.getByTestId(
        `description-toggle-${firstProject.id}`,
      );

      await user.click(descriptionButton);

      const modal = screen.getByRole("dialog");
      expect(modal).toBeInTheDocument();
      expect(
        within(modal).getByText(firstProject.description),
      ).toBeInTheDocument();
    });

    it("shows each paragraph of a multi-paragraph description separately", async () => {
      const user = userEvent.setup();
      renderWithLocale("en");

      await user.click(
        screen.getByTestId("description-toggle-mock-proj-without-image"),
      );

      const modal = screen.getByRole("dialog");
      expect(
        within(modal).getByText("Beta English description"),
      ).toBeInTheDocument();
      expect(
        within(modal).getByText("Beta second paragraph"),
      ).toBeInTheDocument();
    });

    it("closes the modal when clicking the close button", async () => {
      const user = userEvent.setup();
      renderWithLocale("en");

      const firstProject = visibleProjects[0];
      const descriptionButton = screen.getByTestId(
        `description-toggle-${firstProject.id}`,
      );

      await user.click(descriptionButton);
      expect(screen.getByRole("dialog")).toBeInTheDocument();

      const closeButton = screen.getByRole("button", {
        name: en.projects.close,
      });
      await user.click(closeButton);

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("closes the modal when clicking the backdrop", async () => {
      const user = userEvent.setup();
      renderWithLocale("en");

      const firstProject = visibleProjects[0];
      await user.click(
        screen.getByTestId(`description-toggle-${firstProject.id}`),
      );
      expect(screen.getByRole("dialog")).toBeInTheDocument();

      await user.click(screen.getByTestId("modal-backdrop"));

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("shows the project title in the modal header", async () => {
      const user = userEvent.setup();
      renderWithLocale("en");

      const firstProject = visibleProjects[0];
      await user.click(
        screen.getByTestId(`description-toggle-${firstProject.id}`),
      );

      const modal = screen.getByRole("dialog");
      expect(within(modal).getByText(firstProject.title)).toBeInTheDocument();
    });
  });
});
