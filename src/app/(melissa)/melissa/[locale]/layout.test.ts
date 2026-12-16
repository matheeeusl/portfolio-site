import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it, expect, vi } from "vitest";
import { generateMetadata, generateStaticParams } from "./layout";
import { siteUrl } from "@/lib/site";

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

    expect(metadata.title).toBe("Melissa Laureano · Bibliotecaria y educadora");
    expect(metadata.description).toMatch(
      /^Bibliotecaria y educadora en Florianópolis/,
    );
  });

  it("points to itself and to her page in each language", async () => {
    const metadata = await generateMetadata(params("en"));

    expect(metadata.alternates).toEqual({
      canonical: `${siteUrl}/melissa/en`,
      languages: {
        "pt-BR": `${siteUrl}/melissa/pt-BR`,
        en: `${siteUrl}/melissa/en`,
        es: `${siteUrl}/melissa/es`,
        "x-default": `${siteUrl}/melissa/pt-BR`,
      },
    });
  });

  it("gives link previews her Site's name and the page's language", async () => {
    const metadata = await generateMetadata(params("pt-BR"));

    expect(metadata.openGraph).toMatchObject({
      type: "profile",
      url: `${siteUrl}/melissa/pt-BR`,
      title: "Melissa Laureano · Bibliotecária e educadora",
      siteName: "Melissa Laureano",
      locale: "pt_BR",
      alternateLocale: ["en_US", "es_ES"],
    });
  });

  it("uses her own favicon, the book spines, not the Owner's", async () => {
    const metadata = await generateMetadata(params("en"));

    expect(metadata.icons).toEqual({ icon: "/melissa/icon.svg" });
    const file = join(process.cwd(), "public/melissa/icon.svg");
    expect(existsSync(file)).toBe(true);
    // Shapes only: a favicon can't load her web fonts.
    expect(readFileSync(file, "utf8")).not.toMatch(/<text/);
  });
});
