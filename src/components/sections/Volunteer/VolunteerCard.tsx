"use client";

import { Card } from "@/components/ui/Card";
import type { VolunteerView } from "@/lib/getResume";

interface VolunteerCardProps {
  entry: VolunteerView;
  index: number;
}

export const VolunteerCard = ({ entry, index }: VolunteerCardProps) => {
  return (
    <Card
      as="article"
      index={index}
      data-testid={`volunteer-${entry.id}`}
      className="border-teal-500/20 bg-teal-500/5 p-6 dark:border-teal-500/10"
    >
      <div className="mb-3">
        <h3 className="font-semibold text-gray-900 dark:text-slate-100">
          {entry.organization}
        </h3>
        <p className="text-sm font-medium text-teal-600 dark:text-teal-400">
          {entry.role}
        </p>
      </div>
      <p className="text-sm leading-relaxed text-gray-500 dark:text-slate-400">
        {entry.description}
      </p>
    </Card>
  );
};
