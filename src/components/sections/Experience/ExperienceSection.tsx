"use client";

import { useLocale } from "@/i18n/LocaleProvider";
import { getDictionary } from "@/i18n/getDictionary";
import { getResume } from "@/lib/getResume";
import { Section } from "@/components/ui/Section";
import { ExperienceItem } from "./ExperienceItem";

export const ExperienceSection = () => {
  const locale = useLocale();
  const t = getDictionary("matheus", locale);
  const { experiences } = getResume(locale);

  return (
    <Section id="experience" title={t.sections.experience}>
      <ol className="relative border-l border-gray-200 dark:border-slate-700">
        {experiences.map((experience, i) => (
          <ExperienceItem
            key={experience.id}
            experience={experience}
            index={i}
            presentLabel={t.experience.present}
          />
        ))}
      </ol>
    </Section>
  );
};
