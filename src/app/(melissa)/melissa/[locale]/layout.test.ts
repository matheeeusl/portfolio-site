import { describe, it, expect, vi } from "vitest";
import { generateMetadata, generateStaticParams } from "./layout";

vi.mock("next/font/google", () => {
  const font = () => ({ variable: "mock-font" });
  return { Instrument_Serif: font, Manrope: font, IBM_Plex_Mono: font };
});

const params = (locale: string) => ({ params: Promise.resolve({ locale }) });

describe("Melissa's Site root layout", () => {
  it("builds a page for each of her locales", () => {
    expect(generateStaticParams()).toEqual([
      { locale: "pt-BR" },
      { locale: "en" },
      { locale: "es" },
    ]);
  });

  it.each(["pt-BR", "en", "es"])(
    "keeps search engines out in %s until she approves",
    async (locale) => {
      const metadata = await generateMetadata(params(locale));

      expect(metadata.robots).toEqual({ index: false, follow: false });
    },
  );

  it("uses her own title and description", async () => {
    const metadata = await generateMetadata(params("es"));

    expect(metadata.title).toBe("Melissa Laureano");
    expect(metadata.description).toMatch(/bibliotecaria/);
  });
});
