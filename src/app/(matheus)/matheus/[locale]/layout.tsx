import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "@/app/globals.css";
import { notFound } from "next/navigation";
import { getLocaleInfo, resolveLocale } from "@/i18n/config";
import { getSite } from "@/i18n/sites";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import { getDictionary } from "@/i18n/getDictionary";
import { Analytics } from "@/components/Analytics";
import { ThemeScript } from "@/components/ui/ThemeScript";
import { localeUrl, siteName, siteUrl } from "@/lib/site";

const { locales, defaultLocale } = getSite("matheus");

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#020617" },
  ],
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const resolved = resolveLocale("matheus", (await params).locale);
  // Unreachable in practice: dynamicParams = false 404s unknown locales and
  // src/proxy.ts redirects wrong-case ones. Kept to narrow the type safely.
  if (resolved.kind !== "locale") notFound();
  const { locale } = resolved;
  const dict = getDictionary("matheus", locale);
  const url = localeUrl(locale);
  const languages = Object.fromEntries([
    ...locales.map((l) => [l, localeUrl(l)]),
    ["x-default", localeUrl(defaultLocale)],
  ]);
  const alternateOgLocales = locales
    .filter((l) => l !== locale)
    .map((l) => getLocaleInfo(l).ogLocale);

  return {
    title: dict.seo.title,
    description: dict.seo.description,
    metadataBase: new URL(siteUrl),
    alternates: {
      canonical: url,
      languages,
    },
    openGraph: {
      type: "website",
      url,
      title: dict.seo.title,
      description: dict.seo.description,
      locale: getLocaleInfo(locale).ogLocale,
      alternateLocale: alternateOgLocales,
      siteName,
    },
    twitter: {
      card: "summary_large_image",
      title: dict.seo.title,
      description: dict.seo.description,
    },
    icons: {
      icon: "/logo.svg",
    },
  };
}

// Any locale not listed by generateStaticParams is a 404, served by
// app/global-not-found.tsx without rendering this layout.
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const resolved = resolveLocale("matheus", (await params).locale);
  // Unreachable in practice: dynamicParams = false 404s unknown locales and
  // src/proxy.ts redirects wrong-case ones. Kept to narrow the type safely.
  if (resolved.kind !== "locale") notFound();
  const { locale } = resolved;
  const dict = getDictionary("matheus", locale);

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen antialiased bg-white text-gray-900 dark:bg-slate-950 dark:text-slate-100`}
      >
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-blue-500 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:outline-none"
        >
          {dict.a11y.skipToContent}
        </a>
        <LocaleProvider locale={locale}>
          <Analytics />
          {children}
        </LocaleProvider>
      </body>
    </html>
  );
}
