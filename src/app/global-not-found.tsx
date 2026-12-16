import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "@/app/globals.css";
import { defaultLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { NotFound } from "@/components/layout/NotFound";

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
  title: getDictionary(defaultLocale).notFound.title,
  icons: {
    icon: "/logo.svg",
  },
};

// Rendered for every URL that matches no route, including any locale segment
// that is not in generateStaticParams (the matheus/[locale] segment sets
// dynamicParams = false). It bypasses that segment's root layout, so it brings
// its own <html>, fonts and global styles.
export default function GlobalNotFound() {
  return (
    <html lang={defaultLocale}>
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen antialiased bg-white text-gray-900 dark:bg-slate-950 dark:text-slate-100`}
      >
        <NotFound locale={defaultLocale} />
      </body>
    </html>
  );
}
