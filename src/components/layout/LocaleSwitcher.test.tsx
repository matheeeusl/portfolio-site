import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import { LocaleSwitcher } from "./LocaleSwitcher";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  usePathname: () => "/matheus/en",
}));

function renderWithLocale(locale: "en" | "pt-BR") {
  return render(
    <LocaleProvider locale={locale}>
      <LocaleSwitcher />
    </LocaleProvider>,
  );
}

describe("LocaleSwitcher", () => {
  it("shows the BR flag image when locale is en", () => {
    renderWithLocale("en");
    const img = screen.getByRole("img", { name: /português/i });
    expect(img).toHaveAttribute("src", expect.stringContaining("br.svg"));
  });

  it("shows the US flag image when locale is pt-BR", () => {
    renderWithLocale("pt-BR");
    const img = screen.getByRole("img", { name: /english/i });
    expect(img).toHaveAttribute("src", expect.stringContaining("us.svg"));
  });

  it("has aria-label indicating switch to Portuguese when in English", () => {
    renderWithLocale("en");
    expect(
      screen.getByRole("button", { name: /switch to português/i }),
    ).toBeInTheDocument();
  });

  it("has aria-label indicating switch to English when in Portuguese", () => {
    renderWithLocale("pt-BR");
    expect(
      screen.getByRole("button", { name: /switch to english/i }),
    ).toBeInTheDocument();
  });

  it.each([
    ["en", "/matheus/pt-BR"],
    ["pt-BR", "/matheus/en"],
  ] as const)("goes from %s to the other locale's page at %s", (locale, target) => {
    push.mockClear();
    renderWithLocale(locale);

    fireEvent.click(screen.getByRole("button"));

    expect(push).toHaveBeenCalledWith(target);
  });
});
