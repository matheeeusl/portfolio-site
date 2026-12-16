import type { ReactNode } from "react";
import type { MelissaClickTarget } from "@/lib/analytics/clickTarget";

interface ButtonLinkProps {
  href: string;
  variant?: "primary" | "secondary";
  clickTarget?: MelissaClickTarget;
  children: ReactNode;
}

const base =
  "inline-flex min-h-12 items-center justify-center rounded-[10px] px-6 font-mel-sans font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mel-accent";

const variants = {
  primary: "bg-mel-btn text-mel-btn-text hover:opacity-90",
  secondary: "border border-mel-dash text-mel-accent hover:border-mel-accent",
};

/** A button-styled link to a section of her Site. No icons. */
export const ButtonLink = ({
  href,
  variant = "primary",
  clickTarget,
  children,
}: ButtonLinkProps) => (
  <a
    href={href}
    data-click-target={clickTarget}
    className={`${base} ${variants[variant]}`}
  >
    {children}
  </a>
);
