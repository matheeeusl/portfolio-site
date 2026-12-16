import type { MelissaLocale } from "@/types";
import { melissa } from "@/data/melissa";
import { getDictionary } from "@/i18n/getDictionary";
import { Bookplate } from "./Bookplate";
import { SectionBand } from "./SectionBand";
import { SectionHeader } from "./SectionHeader";

interface EducationProps {
  locale: MelissaLocale;
}

/** 003 · Education: her degrees as bookplates. An unknown year shows a placeholder. */
export const Education = ({ locale }: EducationProps) => {
  const { education } = getDictionary("melissa", locale);

  return (
    <SectionBand id="education" labelledBy="education-title" tone="surface">
      <SectionHeader
        id="education-title"
        kicker={education.kicker}
        title={education.title}
        intro={education.intro}
      />
      {melissa.education.length > 0 && (
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-6">
          {melissa.education.map((entry) => {
            const text = education.entries[entry.id];
            return (
              <li key={entry.id}>
                <Bookplate
                  exLibris={education.exLibris}
                  callNumber={entry.callNumber}
                  title={text.title}
                  degree={text.degree}
                  institution={text.institution}
                  year={
                    entry.year ? String(entry.year) : education.yearPlaceholder
                  }
                />
              </li>
            );
          })}
        </ul>
      )}
    </SectionBand>
  );
};
