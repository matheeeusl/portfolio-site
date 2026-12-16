"use client";

import { useSyncExternalStore } from "react";
import { currentTheme, saveTheme, subscribeTheme } from "@/lib/theme";

interface ThemeToggleProps {
  labelLight: string;
  labelDark: string;
}

/**
 * Her light/dark switch. The choice is shared with the Owner's Site
 * (src/lib/theme.ts). The icon follows the `dark` class in CSS, so the
 * server's guess never flashes the wrong one.
 */
export const ThemeToggle = ({ labelLight, labelDark }: ThemeToggleProps) => {
  // The server can't know the theme: it guesses light, and the client corrects
  // it from the class the pre-paint script set.
  const isDark = useSyncExternalStore(
    subscribeTheme,
    () => currentTheme() === "dark",
    () => false,
  );

  return (
    <button
      type="button"
      onClick={() => saveTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? labelLight : labelDark}
      className="border-mel-line bg-mel-surface text-mel-text hover:border-mel-dash focus-visible:outline-mel-accent flex size-11 cursor-pointer items-center justify-center rounded-[10px] border transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      {/* Sun: shown in the dark theme, to go light. */}
      <svg
        aria-hidden="true"
        className="hidden dark:block"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
      {/* Moon: shown in the light theme, to go dark. */}
      <svg
        aria-hidden="true"
        className="dark:hidden"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
    </button>
  );
};
