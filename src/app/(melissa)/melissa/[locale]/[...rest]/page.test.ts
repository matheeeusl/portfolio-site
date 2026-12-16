import { describe, it, expect, vi } from "vitest";
import NotUnderHerSite from "./page";

// The global setup stubs next/navigation; this test needs the real notFound.
vi.mock("next/navigation", async (importOriginal) => importOriginal());

describe("any path under a locale of Melissa's Site", () => {
  it("is not found, so her 404 stub renders", () => {
    let thrown: unknown;
    try {
      NotUnderHerSite();
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toMatchObject({ digest: "NEXT_HTTP_ERROR_FALLBACK;404" });
  });
});
