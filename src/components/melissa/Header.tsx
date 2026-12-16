import type { MelissaLocale } from "@/types";
import { getDictionary } from "@/i18n/getDictionary";
import {
  melissaClickTarget,
  melissaSectionIds,
} from "@/lib/analytics/clickTarget";
import { LanguageSwitch } from "./LanguageSwitch";
import { ThemeToggle } from "./ThemeToggle";

interface HeaderProps {
  locale: MelissaLocale;
}

/** Her header: call-number logo, section links, PT · EN · ES switch and theme toggle. Wraps on small screens. */
export const Header = ({ locale }: HeaderProps) => {
  const { header, nav, theme } = getDictionary("melissa", locale);

  return (
    <header className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-5 py-5 md:px-8">
      <a
        href="#top"
        className="font-mel-mono text-mel-text focus-visible:outline-mel-accent rounded-sm text-sm tracking-[0.06em] focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        {header.logo}
      </a>
      <div className="flex flex-wrap items-center gap-5">
        <nav aria-label={header.navLabel}>
          <ul className="flex flex-wrap gap-x-[22px] gap-y-2 text-sm font-medium">
            {melissaSectionIds.map((id) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  data-click-target={melissaClickTarget.section(id)}
                  className="text-mel-text hover:text-mel-accent focus-visible:outline-mel-accent rounded-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  {nav[id]}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <LanguageSwitch locale={locale} label={header.language} />
        <ThemeToggle labelLight={theme.light} labelDark={theme.dark} />
      </div>
    </header>
  );
};
