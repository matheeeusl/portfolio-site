import type { MelissaLocale } from "@/types";
import { melissa } from "@/data/melissa";
import { getDictionary } from "@/i18n/getDictionary";
import { SectionBand } from "./SectionBand";
import { SectionHeader } from "./SectionHeader";

interface ShelfProps {
  locale: MelissaLocale;
}

interface SpineLook {
  /** Width, height, colors and shading, as full Tailwind classes. */
  classes: string;
  /** Serif titles on the deep and accent books; sans on the rest. */
  serif?: boolean;
}

const featuredLook: SpineLook = {
  classes:
    "w-[74px] h-[264px] bg-mel-deep text-mel-paper shadow-[inset_0_18px_0_rgba(255,255,255,0.12)]",
  serif: true,
};

// The other spines, in the prototype's order. A longer shelf starts over.
const looks: SpineLook[] = [
  {
    classes:
      "w-16 h-[240px] bg-mel-accent text-mel-on-accent shadow-[inset_0_14px_0_rgba(255,255,255,0.18),inset_0_-18px_0_rgba(0,0,0,0.12)]",
  },
  {
    classes:
      "w-14 h-[214px] bg-mel-spine-light text-mel-text shadow-[inset_0_10px_0_rgba(168,76,42,0.2)]",
  },
  {
    classes:
      "w-[52px] h-[200px] bg-mel-card text-mel-text border border-mel-line",
  },
  {
    classes:
      "w-[66px] h-[250px] bg-mel-clay text-mel-ink shadow-[inset_0_12px_0_rgba(255,255,255,0.25)]",
  },
  {
    classes:
      "w-[58px] h-[230px] bg-mel-sand text-mel-ink shadow-[inset_0_-16px_0_rgba(0,0,0,0.08)]",
  },
  { classes: "w-[62px] h-[236px] bg-mel-deep text-mel-paper", serif: true },
  {
    classes:
      "w-[68px] h-[250px] bg-mel-accent text-mel-on-accent shadow-[inset_0_-20px_0_rgba(0,0,0,0.14)]",
    serif: true,
  },
  { classes: "w-[54px] h-[220px] bg-mel-spine-light text-mel-text" },
  {
    classes:
      "w-[52px] h-[206px] bg-mel-card text-mel-text border border-mel-line",
  },
  { classes: "w-14 h-[216px] bg-mel-sand text-mel-ink" },
];

/**
 * 004 · Shelf: her main skills as book spines, the first one featured. Below
 * desktop width the shelf scrolls sideways (focusable, so keyboards can too).
 */
export const Shelf = ({ locale }: ShelfProps) => {
  const { shelf } = getDictionary("melissa", locale);

  return (
    <SectionBand id="shelf" labelledBy="shelf-title">
      <SectionHeader
        id="shelf-title"
        kicker={shelf.kicker}
        title={shelf.title}
        intro={shelf.intro}
      />
      {melissa.shelf.length > 0 && (
        <ul
          aria-label={shelf.title}
          tabIndex={0}
          className="border-mel-shelf focus-visible:outline-mel-accent flex items-end gap-1.5 overflow-x-auto border-b-[14px] px-4 pt-2 focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          {melissa.shelf.map((skill, index) => {
            const featured = index === 0;
            const look = featured
              ? featuredLook
              : looks[(index - 1) % looks.length];
            return (
              <li
                key={`${skill}-${index}`}
                data-featured={featured || undefined}
                className={`${look.classes} flex shrink-0 items-center justify-center rounded-t px-1`}
              >
                <span
                  className={`rotate-180 text-center leading-tight [writing-mode:vertical-rl] ${
                    look.serif
                      ? "font-mel-serif text-[22px]"
                      : "text-[15px] font-semibold"
                  }`}
                >
                  {shelf.skills[skill]}
                </span>
              </li>
            );
          })}
          <li
            data-leaning-book
            aria-hidden="true"
            className="bg-mel-deep mr-16 ml-2.5 h-[200px] w-[66px] shrink-0 origin-bottom-left rotate-[14deg] rounded"
          />
        </ul>
      )}
    </SectionBand>
  );
};
