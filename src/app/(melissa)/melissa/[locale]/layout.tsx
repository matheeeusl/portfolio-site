import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Instrument_Serif, Manrope } from "next/font/google";
import "@/app/globals.css";
import { notFound } from "next/navigation";
import { resolveLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { getSite } from "@/i18n/sites";
import { Analytics } from "@/components/Analytics";
import { ThemeScript } from "@/components/ui/ThemeScript";

const { locales } = getSite("melissa");

// Her fonts, ready for her build: serif headings, sans body, mono labels.
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  weight: ["400", "500"],
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8F1EB" },
    { media: "(prefers-color-scheme: dark)", color: "#1C1917" },
  ],
};

async function localeOf(params: Promise<{ locale: string }>) {
  const resolved = resolveLocale("melissa", (await params).locale);
  // Unreachable in practice: dynamicParams = false 404s unknown locales and
  // src/proxy.ts redirects wrong-case ones. Kept to narrow the type safely.
  if (resolved.kind !== "locale") notFound();
  return resolved.locale;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { seo } = getDictionary("melissa", await localeOf(params));

  return {
    title: seo.title,
    description: seo.description,
    // Kept out of search engines (and the sitemap) until she approves it.
    robots: { index: false, follow: false },
  };
}

// Any locale not listed by generateStaticParams is a 404, served by
// app/global-not-found.tsx without rendering this layout.
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

/** Melissa's Site root layout: her fonts and warm cream/terracotta tokens. */
export default async function MelissaLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const locale = await localeOf(params);
  const dict = getDictionary("melissa", locale);

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body
        className={`${instrumentSerif.variable} ${manrope.variable} ${ibmPlexMono.variable} min-h-screen antialiased font-(family-name:--font-manrope) bg-[#F8F1EB] text-stone-900 dark:bg-stone-900 dark:text-stone-100`}
      >
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#A84C2A] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:outline-none"
        >
          {dict.a11y.skipToContent}
        </a>
        <Analytics />
        {children}
      </body>
    </html>
  );
}
