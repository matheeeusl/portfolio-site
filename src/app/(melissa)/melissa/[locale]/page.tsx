import { notFound } from "next/navigation";
import { resolveLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";

/** A placeholder until her real Site is built (her build slice). */
export default async function MelissaHome({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const resolved = resolveLocale("melissa", (await params).locale);
  // Unreachable in practice: see the layout.
  if (resolved.kind !== "locale") notFound();
  const { placeholder } = getDictionary("melissa", resolved.locale);

  return (
    <main
      id="content"
      className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-4 px-4 text-center"
    >
      <h1 className="font-(family-name:--font-instrument-serif) text-5xl text-[#A84C2A] dark:text-[#E39A78]">
        {placeholder.heading}
      </h1>
      <p className="text-stone-600 dark:text-stone-300">{placeholder.body}</p>
    </main>
  );
}
