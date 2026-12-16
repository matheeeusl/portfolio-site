"use client";

import { useLocale } from "@/i18n/LocaleProvider";
import { getDictionary } from "@/i18n/getDictionary";
import { getResume } from "@/lib/getResume";
import { Section } from "@/components/ui/Section";
import { VolunteerCard } from "./VolunteerCard";

export const VolunteerSection = () => {
  const locale = useLocale();
  const t = getDictionary("matheus", locale);
  const { volunteers } = getResume(locale);

  return (
    <Section
      id="volunteer"
      title={t.volunteer.title}
      subtitle={t.volunteer.subtitle}
      accent="teal"
    >
      <div className="grid gap-6 md:grid-cols-2">
        {volunteers.map((entry, i) => (
          <VolunteerCard key={entry.id} entry={entry} index={i} />
        ))}
      </div>
    </Section>
  );
};
