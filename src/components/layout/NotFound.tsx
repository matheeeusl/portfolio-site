import type { MatheusLocale } from "@/types";
import { getDictionary } from "@/i18n/getDictionary";
import { getSite, sitePath, sites } from "@/i18n/sites";

/** The neutral 404 for the whole domain: it leads to either Site. */
export const NotFound = ({ locale }: { locale: MatheusLocale }) => {
  const { notFound } = getDictionary("matheus", locale);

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
      <nav aria-label={notFound.sites}>
        <ul className="flex gap-4">
          {sites.map((site) => (
            <li key={site}>
              <a
                href={sitePath(site, getSite(site).defaultLocale)}
                className="inline-block rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold transition-colors duration-200 hover:border-blue-500 hover:text-blue-600 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none dark:border-slate-800 dark:hover:border-blue-400 dark:hover:text-blue-400"
              >
                {getSite(site).name}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
};
