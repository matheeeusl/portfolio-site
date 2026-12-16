"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { MelissaLocale } from "@/types";
import type { MelissaClickTarget } from "@/lib/analytics/clickTarget";
import { LanguageSwitch } from "./LanguageSwitch";

interface MobileMenuLink {
  href: string;
  label: string;
  clickTarget: MelissaClickTarget;
}

interface MobileMenuProps {
  locale: MelissaLocale;
  links: MobileMenuLink[];
  labels: { open: string; close: string; nav: string; language: string };
}

/**
 * Her ☰ menu below desktop width: drops down under the sticky header with the
 * section links and the PT · EN · ES switch. Closes on a link, Escape (focus
 * goes back to the button) or a tap outside.
 */
export const MobileMenu = ({ locale, links, labels }: MobileMenuProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const navId = useId();

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      buttonRef.current?.focus();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !rootRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isOpen]);

  return (
    <div ref={rootRef} className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-label={isOpen ? labels.close : labels.open}
        aria-expanded={isOpen}
        aria-controls={navId}
        onClick={() => setIsOpen((open) => !open)}
        className="border-mel-line bg-mel-surface text-mel-text hover:border-mel-dash focus-visible:outline-mel-accent flex size-11 cursor-pointer items-center justify-center rounded-[10px] border transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <svg
          aria-hidden="true"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        >
          {isOpen ? (
            <path d="M6 6l12 12M18 6L6 18" />
          ) : (
            <path d="M4 7h16M4 12h16M4 17h16" />
          )}
        </svg>
      </button>

      {isOpen && (
        <nav
          id={navId}
          aria-label={labels.nav}
          className="border-mel-line bg-mel-bg absolute inset-x-0 top-full border-b px-5 pt-2 pb-5 shadow-[0_12px_24px_var(--mel-shadow)] md:px-8"
        >
          <ul className="flex flex-col">
            {links.map(({ href, label, clickTarget }) => (
              <li key={href} className="border-mel-rule border-b">
                <a
                  href={href}
                  data-click-target={clickTarget}
                  onClick={() => setIsOpen(false)}
                  className="text-mel-text hover:text-mel-accent focus-visible:outline-mel-accent flex min-h-12 items-center rounded-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex">
            <LanguageSwitch locale={locale} label={labels.language} />
          </div>
        </nav>
      )}
    </div>
  );
};
