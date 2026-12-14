"use client";

import { useLocale } from "@/i18n/LocaleProvider";
import { getDictionary } from "@/i18n/getDictionary";
import { getResume } from "@/lib/getResume";
import type { SkillGroupView } from "@/lib/getResume";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { Card } from "@/components/ui/Card";

function CategoryCard({
  group,
  title,
  index,
}: {
  group: SkillGroupView;
  title: string;
  index: number;
}) {
  return (
    <Card
      as="section"
      index={index}
      aria-label={title}
      className="border-gray-200 p-6 dark:border-slate-800"
    >
      <h3 className="mb-4 text-lg font-semibold text-gray-700 dark:text-slate-300">
        {title}
      </h3>
      <ul className="flex flex-wrap gap-2">
        {group.skills.map((skill) => (
          <li
            key={skill}
            data-testid={`skill-${skill.trim().toLowerCase()}`}
            className="rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-500/20 hover:text-blue-500 hover:shadow-sm dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-blue-500/20 dark:hover:text-blue-400"
          >
            {skill}
          </li>
        ))}
      </ul>
    </Card>
  );
}

export const SkillsSection = () => {
  const locale = useLocale();
  const t = getDictionary(locale);
  const { skillGroups } = getResume(locale);
  const {
    ref: headingRef,
    className: headingClass,
    style: headingStyle,
  } = useScrollReveal({ delay: 0 });

  return (
    <section
      id="skills"
      className="scroll-mt-14 py-16"
      aria-labelledby="skills-heading"
    >
      <div className="mx-auto max-w-5xl px-4">
        <div
          ref={headingRef}
          className={`mb-10 ${headingClass}`}
          style={headingStyle}
        >
          <h2
            id="skills-heading"
            className="text-3xl font-bold text-gray-900 dark:text-slate-100"
          >
            {t.sections.skills}
          </h2>
          <div className="mt-2 h-0.5 w-10 rounded-full bg-blue-500" />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {skillGroups.map((group, i) => (
            <CategoryCard
              key={group.category}
              group={group}
              title={t.skills.categories[group.category]}
              index={i}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
