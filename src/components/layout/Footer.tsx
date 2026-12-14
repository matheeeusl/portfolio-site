"use client";

import { useLocale } from "@/i18n/LocaleProvider";
import { getResume } from "@/lib/getResume";
import { clickTarget } from "@/lib/analytics/clickTarget";

export const Footer = () => {
  const { personalInfo } = getResume(useLocale());
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-200 py-8 dark:border-slate-800">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 px-4 md:flex-row md:justify-between">
        <div className="flex gap-6">
          <a
            href={personalInfo.github}
            data-click-target={clickTarget.contact("github")}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="rounded text-gray-500 transition-colors duration-200 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none dark:hover:text-slate-100"
          >
            GitHub
          </a>
          <a
            href={personalInfo.linkedin}
            data-click-target={clickTarget.contact("linkedin")}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="rounded text-gray-500 transition-colors duration-200 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none dark:hover:text-slate-100"
          >
            LinkedIn
          </a>
          <a
            href={`mailto:${personalInfo.email}`}
            data-click-target={clickTarget.contact("email")}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Email"
            className="rounded text-gray-500 transition-colors duration-200 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none dark:hover:text-slate-100"
          >
            Email
          </a>
        </div>
        <p className="text-sm text-gray-500 dark:text-slate-500">
          © {year} {personalInfo.name}
        </p>
      </div>
    </footer>
  );
};
