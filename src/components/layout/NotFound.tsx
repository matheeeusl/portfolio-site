import type { Locale } from "@/types";
import { getLocaleInfo, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { ownerLocalePath } from "@/lib/ownerSite";

export const NotFound = ({ locale }: { locale: Locale }) => {
  const { notFound } = getDictionary(locale);

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-6 px-4 text-center">
      <p className="font-mono text-sm font-semibold text-blue-600 dark:text-blue-400">
        404
      </p>
      <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
        {notFound.heading}
      </h1>
      <p className="text-gray-600 dark:text-slate-400">
        {notFound.description}
      </p>
      <nav aria-label={notFound.languages}>
        <ul className="flex gap-4">
          {locales.map((target) => (
            <li key={target}>
              <a
                href={ownerLocalePath(target)}
                lang={target}
                className="inline-block rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold transition-colors duration-200 hover:border-blue-500 hover:text-blue-600 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none dark:border-slate-800 dark:hover:border-blue-400 dark:hover:text-blue-400"
              >
                {getLocaleInfo(target).label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
};
