import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero/Hero";
import { About } from "@/components/sections/About/About";
import { ExperienceSection } from "@/components/sections/Experience/ExperienceSection";
import { ProjectsSection } from "@/components/sections/Projects/ProjectsSection";
import { SkillsSection } from "@/components/sections/Skills/SkillsSection";
import { VolunteerSection } from "@/components/sections/Volunteer/VolunteerSection";
import { getPersonJsonLd } from "@/lib/site";
import { resolveLocale } from "@/i18n/config";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const resolved = resolveLocale("matheus", (await params).locale);
  // Unreachable in practice: dynamicParams = false 404s unknown locales and
  // src/proxy.ts redirects wrong-case ones. Kept to narrow the type safely.
  if (resolved.kind !== "locale") notFound();
  const { locale } = resolved;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(getPersonJsonLd(locale)),
        }}
      />
      <Header />
      <main id="content">
        <Hero />
        <div>
          <About />
          <ExperienceSection />
          <ProjectsSection />
          <SkillsSection />
          <VolunteerSection />
        </div>
      </main>
      <Footer />
    </>
  );
}
