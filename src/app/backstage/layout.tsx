import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "@/app/globals.css";
import { ThemeScript } from "@/components/ui/ThemeScript";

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
  title: "Backstage",
  robots: { index: false, follow: false },
  icons: {
    icon: "/logo.svg",
  },
};

/**
 * Backstage's own root layout: English only, outside the Owner's Site, and never
 * indexed. Its text is written in place rather than through the i18n system
 * (see CLAUDE.md). Its theme is the visitor's saved one, shared with the Sites.
 */
export default function BackstageLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen antialiased bg-white text-gray-900 dark:bg-slate-950 dark:text-slate-100`}
      >
        {children}
      </body>
    </html>
  );
}
