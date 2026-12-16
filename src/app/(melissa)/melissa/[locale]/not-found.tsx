"use client";

import { useParams } from "next/navigation";
import { resolveLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { getSite, sitePath } from "@/i18n/sites";

// A client component only to read the locale: not-found files get no params.
// Card Catalog styling comes with her build slice; this is a plain stub.
export default function MelissaNotFound() {
  const params = useParams<{ locale: string }>();
  const resolved = resolveLocale("melissa", params.locale ?? "");
  const locale =
    resolved.kind === "locale" ? resolved.locale : getSite("melissa").defaultLocale;
  const { notFound } = getDictionary("melissa", locale);

  return (
    <main
      id="content"
      className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-6 px-4 text-center"
    >
      <p className="font-(family-name:--font-ibm-plex-mono) text-sm text-[#A84C2A] dark:text-[#E39A78]">
        404
      </p>
      <h1 className="font-(family-name:--font-instrument-serif) text-4xl">
        {notFound.heading}
      </h1>
      <p className="text-stone-600 dark:text-stone-300">{notFound.description}</p>
      <a
        href={sitePath("melissa", locale)}
        className="rounded-lg border border-[#A84C2A] px-4 py-2 text-sm font-semibold text-[#A84C2A] focus-visible:ring-2 focus-visible:ring-[#A84C2A] focus-visible:outline-none dark:border-[#E39A78] dark:text-[#E39A78]"
      >
        {notFound.home}
      </a>
    </main>
  );
}
