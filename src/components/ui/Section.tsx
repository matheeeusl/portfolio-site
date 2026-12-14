"use client";

import type { ReactNode } from "react";
import { useScrollReveal } from "@/hooks/useScrollReveal";

type Accent = "blue" | "teal";

const accentBar: Record<Accent, string> = {
  blue: "bg-blue-500",
  teal: "bg-teal-500",
};

interface SectionProps {
  /** The section's id (the header's in-page links target it). */
  id: string;
  /** The translated section title, shown as the h2. */
  title: string;
  /** Optional translated line under the heading, revealed just after it. */
  subtitle?: string;
  /** Colour of the bar under the heading. Defaults to blue. */
  accent?: Accent;
  children: ReactNode;
}

const SectionSubtitle = ({ text }: { text: string }) => {
  const {
    ref: subtitleRef,
    className: subtitleClass,
    style: subtitleStyle,
  } = useScrollReveal({ delay: 50 });

  return (
    <p
      ref={subtitleRef}
      className={`mb-10 text-gray-500 dark:text-slate-400 ${subtitleClass}`}
      style={subtitleStyle}
    >
      {text}
    </p>
  );
};

/**
 * A page section: a landmark named by its heading, the page-width wrapper,
 * the revealed heading with its accent bar and an optional revealed subtitle,
 * followed by the content.
 */
export const Section = ({
  id,
  title,
  subtitle,
  accent = "blue",
  children,
}: SectionProps) => {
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
          className={`${subtitle ? "mb-4" : "mb-10"} ${headingClass}`}
          style={headingStyle}
        >
          <h2
            id={headingId}
            className="text-3xl font-bold text-gray-900 dark:text-slate-100"
          >
            {title}
          </h2>
          <div
            className={`mt-2 h-0.5 w-10 rounded-full ${accentBar[accent]}`}
          />
        </div>
        {subtitle && <SectionSubtitle text={subtitle} />}
        {children}
      </div>
    </section>
  );
};
