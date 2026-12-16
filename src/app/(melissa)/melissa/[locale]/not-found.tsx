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
      <p className="font-mel-mono text-sm text-mel-accent">
        404
      </p>
      <h1 className="font-mel-serif text-4xl">
        {notFound.heading}
      </h1>
      <p className="text-mel-soft">{notFound.description}</p>
      <a
        href={sitePath("melissa", locale)}
        className="inline-flex min-h-11 items-center rounded-[10px] border border-mel-dash px-4 text-sm font-semibold text-mel-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mel-accent"
      >
        {notFound.home}
      </a>
    </main>
  );
}
