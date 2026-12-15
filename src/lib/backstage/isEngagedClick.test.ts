import { describe, it, expect } from "vitest";
import { isEngagedClick } from "./isEngagedClick";

describe("isEngagedClick", () => {
  it("counts acting on a project, a contact channel or the resume", () => {
    for (const target of [
      "project:shop:repo",
      "project:shop:live",
      "project:shop:details",
      "contact:linkedin",
      "contact:email-copy",
      "resume:download",
    ]) {
      expect(isEngagedClick(target)).toBe(true);
    }
  });

  it("does not count jumping to a section", () => {
    for (const target of ["section:about", "section:projects", "section:hero"]) {
      expect(isEngagedClick(target)).toBe(false);
    }
  });
});
