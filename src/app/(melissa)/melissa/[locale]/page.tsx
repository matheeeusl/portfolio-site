import { notFound } from "next/navigation";
import { resolveLocale } from "@/i18n/config";
import { Header } from "@/components/melissa/Header";
import { Hero } from "@/components/melissa/Hero";
import { About } from "@/components/melissa/About";
import { Catalog } from "@/components/melissa/Catalog";
import { Education } from "@/components/melissa/Education";
import { Shelf } from "@/components/melissa/Shelf";
import { SpecialCollections } from "@/components/melissa/SpecialCollections";
import { CirculationDesk } from "@/components/melissa/CirculationDesk";
import { Footer } from "@/components/melissa/Footer";
import { getMelissaPersonJsonLd, serializeJsonLd } from "@/lib/melissaSite";

/** Her home page: header, then her sections, added one by one (#54). */
export default async function MelissaHome({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const resolved = resolveLocale("melissa", (await params).locale);
  // Unreachable in practice: see the layout.
  if (resolved.kind !== "locale") notFound();

  return (
    <>
      {/* Search engines' summary of her: a Person, with the Owner as spouse. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(getMelissaPersonJsonLd(resolved.locale)),
        }}
      />
      <Header locale={resolved.locale} />
      <main id="content">
        <Hero locale={resolved.locale} />
        <About locale={resolved.locale} />
        <Catalog locale={resolved.locale} />
        <Education locale={resolved.locale} />
        <Shelf locale={resolved.locale} />
        <SpecialCollections locale={resolved.locale} />
        <CirculationDesk locale={resolved.locale} />
      </main>
      <Footer />
    </>
  );
}
