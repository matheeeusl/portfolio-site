import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "@/app/globals.css";
import { getSite } from "@/i18n/sites";
import { getDictionary } from "@/i18n/getDictionary";
import { NotFound } from "@/components/layout/NotFound";
import { ThemeScript } from "@/components/ui/ThemeScript";

// Neutral between the two Sites; its text is in the domain's default language.
const { defaultLocale } = getSite("matheus");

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

export const metadata: Metadata = {
  title: getDictionary("matheus", defaultLocale).notFound.title,
  icons: {
    icon: "/logo.svg",
  },
};

// Rendered for every URL that matches no route, including any locale segment
// that is not in a Site's generateStaticParams (each [locale] segment sets
// dynamicParams = false). It bypasses the Sites' root layouts, so it brings its
// own <html>, fonts, global styles and theme, and leads to either Site.
export default function GlobalNotFound() {
  return (
    <html lang={defaultLocale} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen antialiased bg-white text-gray-900 dark:bg-slate-950 dark:text-slate-100`}
      >
        <NotFound locale={defaultLocale} />
      </body>
    </html>
  );
}
