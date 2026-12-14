import { describe, it, expect } from "vitest";
import type { Project, Skill } from "@/types";
import { getResume } from "./getResume";
import type { ResumeData } from "./getResume";

function project(overrides: Partial<Project> & Pick<Project, "id">): Project {
  return {
    title: `Title ${overrides.id}`,
    description: {
      en: `English ${overrides.id}`,
      "pt-BR": `Português ${overrides.id}`,
    },
    technologies: ["React"],
    githubUrl: `https://github.com/mock/${overrides.id}`,
    featured: false,
    ...overrides,
  };
}

function data(projects: Project[], skills: Skill[] = []): ResumeData {
  return { projects, skills };
}

function skill(name: string, category: Skill["category"]): Skill {
  return { name, category, level: "advanced" };
}

describe("getResume", () => {
  describe("projects", () => {
    it("leaves out hidden projects", () => {
      const resume = getResume(
        "en",
        data([
          project({ id: "visible" }),
          project({ id: "hidden", hidden: true }),
        ]),
      );

      expect(resume.projects.map((p) => p.id)).toEqual(["visible"]);
    });

    it("keeps the original order of visible projects", () => {
      const resume = getResume(
        "en",
        data([
          project({ id: "a" }),
          project({ id: "b", hidden: true }),
          project({ id: "c" }),
          project({ id: "d" }),
        ]),
      );

      expect(resume.projects.map((p) => p.id)).toEqual(["a", "c", "d"]);
    });

    it("marks WIP projects and leaves others not WIP", () => {
      const resume = getResume(
        "en",
        data([project({ id: "wip", wip: true }), project({ id: "done" })]),
      );

      expect(resume.projects.map((p) => [p.id, p.wip])).toEqual([
        ["wip", true],
        ["done", false],
      ]);
    });

    it("returns the English description for en", () => {
      const resume = getResume("en", data([project({ id: "x" })]));

      expect(resume.projects[0].description).toBe("English x");
    });

    it("returns the Portuguese description for pt-BR", () => {
      const resume = getResume("pt-BR", data([project({ id: "x" })]));

      expect(resume.projects[0].description).toBe("Português x");
    });

    it("passes through links, image, technologies and featured", () => {
      const resume = getResume(
        "en",
        data([
          project({
            id: "full",
            title: "Full",
            technologies: ["Vue", "Go"],
            githubUrl: "https://github.com/mock/full",
            liveUrl: "https://full.example.com",
            imageUrl: "/full.jpg",
            featured: true,
          }),
          project({ id: "bare" }),
        ]),
      );

      expect(resume.projects[0]).toEqual({
        id: "full",
        title: "Full",
        description: "English full",
        technologies: ["Vue", "Go"],
        githubUrl: "https://github.com/mock/full",
        liveUrl: "https://full.example.com",
        imageUrl: "/full.jpg",
        featured: true,
        wip: false,
      });
      expect(resume.projects[1].liveUrl).toBeUndefined();
      expect(resume.projects[1].imageUrl).toBeUndefined();
    });

    it("returns no projects when every project is hidden", () => {
      const resume = getResume(
        "en",
        data([project({ id: "h", hidden: true })]),
      );

      expect(resume.projects).toEqual([]);
    });
  });

  describe("skill groups", () => {
    it("groups skills by category, keeping their order within a group", () => {
      const resume = getResume(
        "en",
        data(
          [],
          [
            skill("React", "frontend"),
            skill("Node.js", "backend"),
            skill("Vue", "frontend"),
          ],
        ),
      );

      expect(resume.skillGroups).toEqual([
        { category: "frontend", skills: ["React", "Vue"] },
        { category: "backend", skills: ["Node.js"] },
      ]);
    });

    it("orders groups by the fixed category order, not by data order", () => {
      const resume = getResume(
        "en",
        data(
          [],
          [
            skill("Docker", "devops"),
            skill("Vitest", "testing"),
            skill("Redux", "state"),
            skill("Shopify", "ecommerce"),
            skill("Node.js", "backend"),
            skill("React", "frontend"),
          ],
        ),
      );

      expect(resume.skillGroups.map((g) => g.category)).toEqual([
        "frontend",
        "backend",
        "state",
        "testing",
        "ecommerce",
        "devops",
      ]);
    });

    it("leaves out categories with no skills", () => {
      const resume = getResume(
        "en",
        data([], [skill("Vitest", "testing"), skill("React", "frontend")]),
      );

      expect(resume.skillGroups.map((g) => g.category)).toEqual([
        "frontend",
        "testing",
      ]);
    });

    it("returns no groups when there are no skills", () => {
      expect(getResume("en", data([])).skillGroups).toEqual([]);
    });
  });

  it("uses the real resume data when no data is given", () => {
    const resume = getResume("en");

    expect(Array.isArray(resume.projects)).toBe(true);
  });
});
