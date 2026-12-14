"use client";

import type { ReactNode } from "react";
import { useScrollReveal } from "@/hooks/useScrollReveal";

interface SectionProps {
  /** The section's id (the header's in-page links target it). */
  id: string;
  /** The translated section title, shown as the h2. */
  title: string;
  children: ReactNode;
}

/**
 * A page section: a landmark named by its heading, the page-width wrapper,
 * and the revealed heading with its accent bar, followed by the content.
 */
export const Section = ({ id, title, children }: SectionProps) => {
  const headingId = `${id}-heading`;
  const {
    ref: headingRef,
    className: headingClass,
    style: headingStyle,
  } = useScrollReveal({ delay: 0 });

  return (
    <section id={id} className="scroll-mt-14 py-16" aria-labelledby={headingId}>
      <div className="mx-auto max-w-5xl px-4">
        <div
          ref={headingRef}
          className={`mb-10 ${headingClass}`}
          style={headingStyle}
        >
          <h2
            id={headingId}
            className="text-3xl font-bold text-gray-900 dark:text-slate-100"
          >
            {title}
          </h2>
          <div className="mt-2 h-0.5 w-10 rounded-full bg-blue-500" />
        </div>
        {children}
      </div>
    </section>
  );
};
