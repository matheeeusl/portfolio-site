import { describe, it, expect } from "vitest";
import { clickTargetLabel } from "./clickTargetLabel";

describe("clickTargetLabel", () => {
  it("names a project and what was opened, without the proj- prefix", () => {
    expect(clickTargetLabel("project:proj-cypher-system:repo")).toBe("cypher-system · repo");
    expect(clickTargetLabel("project:shop:live")).toBe("shop · live");
  });

  it("names a contact channel or section by itself", () => {
    expect(clickTargetLabel("contact:email-copy")).toBe("email-copy");
    expect(clickTargetLabel("section:about")).toBe("about");
  });

  it("calls the resume a resume download", () => {
    expect(clickTargetLabel("resume:download")).toBe("resume download");
  });
});
