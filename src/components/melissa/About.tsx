import type { MelissaLocale } from "@/types";
import { getDictionary } from "@/i18n/getDictionary";
import { SectionBand } from "./SectionBand";
import { SectionHeader } from "./SectionHeader";

interface AboutProps {
  locale: MelissaLocale;
}

/**
 * 001 · About: the catalog entry beside her bio. Her quote joins the bio once
 * she gives one; until then it is left out, never shown as a placeholder.
 */
export const About = ({ locale }: AboutProps) => {
  const { about } = getDictionary("melissa", locale);

  return (
    <SectionBand id="about" labelledBy="about-title" tone="surface">
      <div className="flex flex-wrap gap-x-12">
        <div className="flex-[1_1_260px]">
          <SectionHeader
            id="about-title"
            kicker={about.kicker}
            title={about.title}
          />
        </div>
        <div className="text-mel-body flex min-w-0 flex-[2_1_520px] flex-col gap-4 text-lg">
          {about.bio.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </div>
      </div>
    </SectionBand>
  );
};
