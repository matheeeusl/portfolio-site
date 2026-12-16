import { notFound } from "next/navigation";
import { resolveLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { Header } from "@/components/melissa/Header";

/** Her home page: the header, then a placeholder while her sections are built (#54). */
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
    <>
      <Header locale={resolved.locale} />
      <main
        id="content"
        className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-4 px-4 text-center"
      >
        <h1 className="font-mel-serif text-mel-accent text-5xl">
          {placeholder.heading}
        </h1>
        <p className="text-mel-soft">{placeholder.body}</p>
      </main>
    </>
  );
}
