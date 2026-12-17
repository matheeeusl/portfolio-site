import { render, screen, within } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { MelissaData } from "@/data/melissa";
import { Hero } from "./Hero";
import { expectMotionSafe, paperTransition } from "@/test/melissaMotion";

const data = vi.hoisted(() => ({ current: {} as MelissaData }));

vi.mock("@/data/melissa", () => ({
  get melissa() {
    return data.current;
  },
}));

vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} />
  ),
}));

const base: MelissaData = {
  name: { first: "Ana Maria", last: "Souza Lima" },
  status: { kind: "available" },
  catalog: [],
  education: [],
  shelf: [],
  collections: [],
  authorityHeading: "Souza, Ana Maria Lima, 1990-",
  contact: {
    email: "ana@example.com",
    linkedin: { url: "https://www.linkedin.com/in/ana/", handle: "ana" },
    instagram: { url: "https://www.instagram.com/ana/", handle: "@ana" },
  },
};

/** The value next to a term of her catalog record. */
function valueOf(term: string) {
  return screen.getByText(term, { selector: "dt" })
    .nextElementSibling as HTMLElement;
}

describe("Melissa's Hero", () => {
  beforeEach(() => {
    data.current = base;
  });

  it("is the top of the page, named by her name on two lines", () => {
    render(<Hero locale="en" />);

    const heading = screen.getByRole("heading", {
      level: 1,
      name: "Ana Maria Souza Lima",
    });
    expect(heading.closest("section")).toHaveAttribute("id", "top");
    expect(
      screen.getByRole("region", { name: "Ana Maria Souza Lima" }),
    ).toBeInTheDocument();
  });

  it("opens with the call-number kicker and her lead", () => {
    render(<Hero locale="pt-BR" />);

    expect(
      screen.getByText("Nº de chamada 020.92 LAU · Florianópolis, Brasil"),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/^Bibliotecária e educadora\./),
    ).toBeInTheDocument();
  });

  it("shows her portrait when there is one", () => {
    data.current = {
      ...base,
      portrait: { src: "/melissa/portrait.jpg", width: 800, height: 800 },
    };
    render(<Hero locale="en" />);

    expect(
      screen.getByRole("img", { name: "Melissa smiling" }),
    ).toHaveAttribute("src", "/melissa/portrait.jpg");
  });

  it("keeps an empty, hidden photo slot until her portrait arrives", () => {
    render(<Hero locale="en" />);

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("lists her catalog record: subjects, languages, family, status", () => {
    render(<Hero locale="es" />);

    const terms = screen.getAllByRole("term").map((term) => term.textContent);
    expect(terms).toEqual(["Materias", "Idiomas", "Familia", "Estado"]);
    expect(valueOf("Materias")).toHaveTextContent(
      "Bibliotecas escolares y públicas — Educación — Música — Repostería",
    );
  });

  it.each([
    ["pt-BR", "Família", "/matheus/pt-BR"],
    ["en", "Family", "/matheus/en"],
    // The Owner's Site has no Spanish: his default locale.
    ["es", "Familia", "/matheus/pt-BR"],
  ] as const)(
    "links the Family line to the Owner's Site (%s)",
    (locale, term, href) => {
      render(<Hero locale={locale} />);

      const link = within(valueOf(term)).getByRole("link");
      expect(link).toHaveAttribute("href", href);
      expect(link).toHaveAttribute("data-click-target", "site:matheus:family");
    },
  );

  it.each([
    [{ kind: "available" } as const, "Available: open to new projects"],
    [
      { kind: "checkedOut", place: "City Library" } as const,
      "Checked out: currently at City Library",
    ],
    [{ kind: "onHold" } as const, "On hold: at home with Levi"],
  ])("shows her status (%o)", (status, line) => {
    data.current = { ...base, status };
    render(<Hero locale="en" />);

    expect(valueOf("Status")).toHaveTextContent(line);
  });

  it("leads to the catalog and the contact slip", () => {
    render(<Hero locale="en" />);

    expect(
      screen.getByRole("link", { name: "Browse the catalog" }),
    ).toHaveAttribute("data-click-target", "section:catalog");
    expect(screen.getByRole("link", { name: "Contact" })).toHaveAttribute(
      "href",
      "#contact",
    );
  });

  describe("motion", () => {
    function polaroid(container: HTMLElement) {
      return container.querySelector("[data-polaroid]") as HTMLElement;
    }

    it("keeps the polaroid's tilt without motion", () => {
      const { container } = render(<Hero locale="en" />);

      expect(polaroid(container)).toHaveClass("-rotate-[2.5deg]");
    });

    it("lifts and straightens the polaroid on hover, only with motion allowed", () => {
      const { container } = render(<Hero locale="en" />);

      const paper = polaroid(container);
      expect(paper).toHaveClass(
        "motion-safe:group-hover:-translate-y-1.5",
        "motion-safe:group-hover:-rotate-1",
        ...paperTransition,
      );
      expectMotionSafe(paper);
      // The still sway wrapper takes the hover, so the paper never moves out from under the pointer.
      expect(paper.parentElement).toHaveClass("group");
    });

    it("sways the polaroid gently, pausing while it is hovered", () => {
      const { container } = render(<Hero locale="en" />);

      const sway = polaroid(container).parentElement as HTMLElement;
      expect(sway).toHaveClass(
        "motion-safe:animate-mel-sway-polaroid",
        "motion-safe:hover:[animation-play-state:paused]",
      );
      expectMotionSafe(sway);
    });
  });
});
