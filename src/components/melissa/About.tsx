import type { MelissaLocale } from "@/types";
import { getDictionary } from "@/i18n/getDictionary";
import { SectionBand } from "./SectionBand";
import { SectionHeader } from "./SectionHeader";

interface AboutProps {
  locale: MelissaLocale;
}

/**
 * 001 · About: the catalog entry beside her quote and bio. The quote is a
 * bracketed placeholder for her to write while the Site is under review.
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
          <blockquote className="font-mel-serif text-mel-text text-[26px] leading-tight md:text-[30px]">
            <p>“{about.quote}”</p>
          </blockquote>
          {about.bio.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </div>
      </div>
    </SectionBand>
  );
};
