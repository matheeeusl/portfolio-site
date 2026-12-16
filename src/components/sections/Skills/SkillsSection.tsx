"use client";

import { useLocale } from "@/i18n/LocaleProvider";
import { getDictionary } from "@/i18n/getDictionary";
import { getResume } from "@/lib/getResume";
import type { SkillGroupView } from "@/lib/getResume";
import { Card } from "@/components/ui/Card";
import { Section } from "@/components/ui/Section";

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
  const t = getDictionary("matheus", locale);
  const { skillGroups } = getResume(locale);

  return (
    <Section id="skills" title={t.sections.skills}>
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
    </Section>
  );
};
