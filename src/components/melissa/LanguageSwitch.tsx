"use client";

import { useRouter } from "next/navigation";
import type { MelissaLocale } from "@/types";
import { getSite, sitePath } from "@/i18n/sites";

// Each language as she shows it: a short code, and its name in its own tongue.
const languages: Record<MelissaLocale, { code: string; name: string }> = {
  "pt-BR": { code: "PT", name: "Português" },
  en: { code: "EN", name: "English" },
  es: { code: "ES", name: "Español" },
};

interface LanguageSwitchProps {
  locale: MelissaLocale;
  /** The group's name, in the page's language. */
  label: string;
}

/** PT · EN · ES: one pressed button per locale, each leading to her home page in it. */
export const LanguageSwitch = ({ locale, label }: LanguageSwitchProps) => {
  const router = useRouter();

  return (
    <div
      role="group"
      aria-label={label}
      className="border-mel-line flex gap-0.5 rounded-[10px] border p-[3px]"
    >
      {getSite("melissa").locales.map((option) => {
        const pressed = option === locale;
        const { code, name } = languages[option];
        return (
          <button
            key={option}
            type="button"
            aria-pressed={pressed}
            title={name}
            onClick={() => {
              if (!pressed) router.push(sitePath("melissa", option));
            }}
            className={`font-mel-mono focus-visible:outline-mel-accent min-h-9 min-w-11 cursor-pointer rounded-[7px] text-xs font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 ${
              pressed
                ? "bg-mel-btn text-mel-btn-text"
                : "text-mel-text hover:bg-mel-band"
            }`}
          >
            {code}
          </button>
        );
      })}
    </div>
  );
};
