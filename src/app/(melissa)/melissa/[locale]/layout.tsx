import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Instrument_Serif, Manrope } from "next/font/google";
import "@/app/globals.css";
import { notFound } from "next/navigation";
import { resolveLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { getSite } from "@/i18n/sites";
import { Analytics } from "@/components/Analytics";
import {
  melissaLocaleUrl,
  melissaOgLocale,
  melissaSiteName,
} from "@/lib/melissaSite";
import { siteUrl } from "@/lib/site";
import { ThemeScript } from "@/components/ui/ThemeScript";

const { locales, defaultLocale } = getSite("melissa");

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
    { media: "(prefers-color-scheme: dark)", color: "#1E1714" },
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
  const locale = await localeOf(params);
  const { seo } = getDictionary("melissa", locale);
  const url = melissaLocaleUrl(locale);

  return {
    title: seo.title,
    description: seo.description,
    metadataBase: new URL(siteUrl),
    alternates: {
      canonical: url,
      languages: Object.fromEntries([
        ...locales.map((l) => [l, melissaLocaleUrl(l)]),
        ["x-default", melissaLocaleUrl(defaultLocale)],
      ]),
    },
    openGraph: {
      type: "profile",
      url,
      title: seo.title,
      description: seo.description,
      siteName: melissaSiteName,
      locale: melissaOgLocale(locale),
      alternateLocale: locales
        .filter((l) => l !== locale)
        .map((l) => melissaOgLocale(l)),
    },
    twitter: {
      card: "summary",
      title: seo.title,
      description: seo.description,
    },
    // Her own favicon: book spines from her Shelf.
    icons: { icon: "/melissa/icon.svg" },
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

/** Melissa's Site root layout: her fonts and Card Catalog tokens (src/app/melissa.css). */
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
        className={`${instrumentSerif.variable} ${manrope.variable} ${ibmPlexMono.variable} bg-mel-bg font-mel-sans text-mel-text min-h-screen antialiased transition-colors duration-300`}
      >
        <a
          href="#content"
          className="focus:bg-mel-accent focus:text-mel-on-accent sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:outline-none"
        >
          {dict.a11y.skipToContent}
        </a>
        <Analytics />
        {children}
      </body>
    </html>
  );
}
