"use client";

import { useParams } from "next/navigation";
import { resolveLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { getSite, sitePath } from "@/i18n/sites";

// A client component only to read the locale: not-found files get no params.
// Styled as one of her index cards, with no call number to file it under.
export default function MelissaNotFound() {
  const params = useParams<{ locale: string }>();
  const resolved = resolveLocale("melissa", params.locale ?? "");
  const locale =
    resolved.kind === "locale"
      ? resolved.locale
      : getSite("melissa").defaultLocale;
  const { notFound } = getDictionary("melissa", locale);

  return (
    <main
      id="content"
      className="flex min-h-screen items-center justify-center px-5 py-16"
    >
      {/* React puts the title in the head: not-found files get no metadata. */}
      <title>{notFound.title}</title>
      <article className="bg-mel-card border-mel-accent relative w-full max-w-xl rounded-lg border-t-[6px] bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_31px,var(--mel-rule)_31px,var(--mel-rule)_32px)] px-7 pt-5 pb-14 shadow-[0_2px_0_var(--mel-line)]">
        <p className="font-mel-mono text-mel-muted text-xs">
          {notFound.callNumber}
        </p>
        <h1 className="font-mel-serif text-mel-text mt-2 text-[34px] leading-[1.15] font-normal md:text-[42px]">
          {notFound.heading}
        </h1>
        <p className="text-mel-body mt-3 mb-6">{notFound.description}</p>
        <a
          href={sitePath("melissa", locale)}
          className="bg-mel-btn text-mel-btn-text focus-visible:outline-mel-accent inline-flex min-h-11 items-center rounded-[10px] px-5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <span aria-hidden="true">←&nbsp;</span>
          {notFound.home}
        </a>
        <span
          data-punch-hole
          aria-hidden="true"
          className="bg-mel-bg border-mel-line absolute bottom-4 left-1/2 size-3.5 -translate-x-1/2 rounded-full border"
        />
      </article>
    </main>
  );
}
