import { describe, it, expect } from "vitest";
import { statusLine } from "./statusLine";

describe("statusLine", () => {
  it("says she is available", () => {
    expect(statusLine({ kind: "available" }, "en")).toBe(
      "Available: open to new projects",
    );
  });

  it("names where she is checked out, when known", () => {
    expect(
      statusLine({ kind: "checkedOut", place: "Colégio Catarinense" }, "pt-BR"),
    ).toBe("Emprestada: atualmente em Colégio Catarinense");
  });

  it("says only that she is checked out when the place is unknown", () => {
    expect(statusLine({ kind: "checkedOut" }, "es")).toBe("Prestada");
  });

  it("says she is at home with Levi, without a return date when unknown", () => {
    expect(statusLine({ kind: "onHold" }, "en")).toBe(
      "On hold: at home with Levi",
    );
  });

  it.each([
    ["en", "On hold: at home with Levi, back in March 2027"],
    ["pt-BR", "Em espera: em casa com o Levi, de volta em março de 2027"],
    ["es", "En espera: en casa con Levi, de vuelta en marzo de 2027"],
  ] as const)("writes the return month in %s", (locale, line) => {
    expect(statusLine({ kind: "onHold", returnMonth: "2027-03" }, locale)).toBe(
      line,
    );
  });
});
