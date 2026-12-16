import "@testing-library/jest-dom/vitest";
import * as vitestAxeMatchers from "vitest-axe/matchers";
import { expect, vi } from "vitest";
expect.extend(vitestAxeMatchers);

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => "/matheus/en",
}));

// jsdom doesn't implement IntersectionObserver — provide a no-op stub.
// Skipped in files that opt into the node environment (route handlers).
if (typeof window !== "undefined") {
  Object.defineProperty(window, "IntersectionObserver", {
    writable: true,
    configurable: true,
    value: class {
      observe() {}
      disconnect() {}
    },
  });
}
