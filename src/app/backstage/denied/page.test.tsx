import { describe, it, expect, vi } from "vitest";

const { notFound } = vi.hoisted(() => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));
vi.mock("next/navigation", () => ({ notFound }));

import DeniedPage from "./page";

describe("Backstage's refused sign-in page", () => {
  it("is a plain 404, so Backstage doesn't advertise itself", () => {
    expect(() => DeniedPage()).toThrow("NEXT_NOT_FOUND");
  });
});
