"use client";

import { useLocale } from "@/i18n/LocaleProvider";
import { getDictionary } from "@/i18n/getDictionary";
import { getResume } from "@/lib/getResume";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { Section } from "@/components/ui/Section";
import { AboutBio } from "./AboutBio";
import { EducationItem } from "./EducationItem";

export const About = () => {
  const locale = useLocale();
  const t = getDictionary("matheus", locale);
  const { personalInfo, education, resumeHref } = getResume(locale);

  const {
    ref: bioRef,
    className: bioClass,
    style: bioStyle,
  } = useScrollReveal({ delay: 100 });
  const {
    ref: eduHeadingRef,
    className: eduHeadingClass,
    style: eduHeadingStyle,
  } = useScrollReveal({ delay: 0 });

  return (
    <Section id="about" title={t.sections.about}>
      <div className="grid gap-10 lg:grid-cols-2">
        <div ref={bioRef} className={bioClass} style={bioStyle}>
          <AboutBio
            bio={personalInfo.bio}
            downloadLabel={t.about.downloadResume}
            resumeHref={resumeHref}
          />
        </div>

        <div>
          <h3
            ref={eduHeadingRef}
            className={`mb-6 text-xl font-semibold text-gray-900 dark:text-slate-100 ${eduHeadingClass}`}
            style={eduHeadingStyle}
          >
            {t.sections.education}
          </h3>
          <ul className="space-y-4">
            {education.map((entry, i) => (
              <EducationItem
                key={entry.id}
                entry={entry}
                index={i}
                presentLabel={t.education.present}
              />
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
};
