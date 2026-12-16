import type { MelissaLocale } from "@/types";
import { getDictionary } from "@/i18n/getDictionary";
import {
  melissaClickTarget,
  melissaSectionIds,
} from "@/lib/analytics/clickTarget";
import { LanguageSwitch } from "./LanguageSwitch";
import { MobileMenu } from "./MobileMenu";
import { ThemeToggle } from "./ThemeToggle";

interface HeaderProps {
  locale: MelissaLocale;
}

/**
 * Her sticky header: call-number logo, section links, PT · EN · ES switch and
 * theme toggle. Below desktop width the links and the switch move into the ☰
 * menu, and the logo breaks onto two lines like a spine label.
 */
export const Header = ({ locale }: HeaderProps) => {
  const { header, nav, theme } = getDictionary("melissa", locale);
  const links = melissaSectionIds.map((id) => ({
    href: `#${id}`,
    label: nav[id],
    clickTarget: melissaClickTarget.section(id),
  }));

  return (
    <header className="border-mel-line bg-mel-bg/85 sticky top-0 z-40 border-b backdrop-blur">
      <div className="relative mx-auto flex max-w-[1160px] items-center justify-between gap-4 px-5 py-4 md:px-8 lg:py-5">
        <a
          href="#top"
          className="font-mel-mono text-mel-text focus-visible:outline-mel-accent rounded-sm text-sm leading-snug tracking-[0.06em] focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <span className="block lg:inline">{header.logoCallNumber}</span>{" "}
          <span className="hidden lg:inline">·</span>{" "}
          <span className="block lg:inline">{header.logoName}</span>
        </a>

        <div className="flex items-center gap-5">
          <nav aria-label={header.navLabel} className="hidden lg:block">
            <ul className="flex gap-[22px] text-sm font-medium">
              {links.map(({ href, label, clickTarget }) => (
                <li key={href}>
                  <a
                    href={href}
                    data-click-target={clickTarget}
                    className="text-mel-text hover:text-mel-accent focus-visible:outline-mel-accent rounded-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="hidden lg:flex">
            <LanguageSwitch locale={locale} label={header.language} />
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle labelLight={theme.light} labelDark={theme.dark} />
            <MobileMenu
              locale={locale}
              links={links}
              labels={{
                open: header.menuOpen,
                close: header.menuClose,
                nav: header.navLabel,
                language: header.language,
              }}
            />
          </div>
        </div>
      </div>
    </header>
  );
};
