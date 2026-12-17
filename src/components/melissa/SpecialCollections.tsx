import type { MelissaLocale } from "@/types";
import { melissa } from "@/data/melissa";
import { getDictionary } from "@/i18n/getDictionary";
import { melissaClickTarget } from "@/lib/analytics/clickTarget";
import { ownerSitePath } from "./ownerSitePath";
import { SectionBand } from "./SectionBand";
import { SectionHeader } from "./SectionHeader";
import { paperTransition, pauseSwayOnHover } from "./paperMotion";

interface SpecialCollectionsProps {
  locale: MelissaLocale;
}

/** Each polaroid sits a little crooked, alternating sides, as in the prototype. */
const tilts = [
  "-rotate-[1.5deg]",
  "rotate-1",
  "-rotate-[0.5deg]",
  "rotate-[1.5deg]",
];
const slots = ["bg-mel-slot", "bg-mel-slot-alt"];

/**
 * 005 · Special Collections: her life beyond the library as polaroids, every
 * item shown, and a sticky note pointing to the Owner's Site. Photos are not
 * in yet: each polaroid shows a labelled slot for her to fill.
 */
export const SpecialCollections = ({ locale }: SpecialCollectionsProps) => {
  const { collections } = getDictionary("melissa", locale);

  return (
    <SectionBand id="collections" labelledBy="collections-title" tone="band">
      <div className="flex flex-wrap items-end justify-between gap-x-12">
        <SectionHeader
          id="collections-title"
          kicker={collections.kicker}
          title={collections.title}
          intro={collections.intro}
        />
        <div
          className={`group motion-safe:animate-mel-sway-note mb-10 w-[220px] flex-none origin-top motion-safe:focus-within:[animation-play-state:paused] ${pauseSwayOnHover}`}
        >
          <a
            href={ownerSitePath(locale)}
            data-click-target={melissaClickTarget.otherSite("note")}
            className={`bg-mel-sticky text-mel-ink focus-visible:outline-mel-accent block rotate-2 px-[18px] pt-[18px] pb-5 text-[15px] leading-[1.45] shadow-[0_10px_20px_var(--mel-shadow)] focus-visible:outline-2 focus-visible:outline-offset-4 motion-safe:group-hover:-translate-y-[5px] motion-safe:group-hover:rotate-[0.5deg] motion-safe:focus-visible:-translate-y-[5px] motion-safe:focus-visible:rotate-[0.5deg] ${paperTransition}`}
          >
            {collections.note.text}{" "}
            <span className="text-mel-ink-accent font-bold">
              {collections.note.link}
              <span aria-hidden="true"> →</span>
            </span>
          </a>
        </div>
      </div>

      {melissa.collections.length > 0 && (
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(230px,100%),1fr))] gap-7">
          {melissa.collections.map((item, index) => {
            const text = collections.items[item.id];
            return (
              <li key={item.id} className="group">
                <figure
                  className={`bg-mel-polaroid text-mel-ink rounded-md p-3 pb-4 motion-safe:group-hover:-translate-y-2 motion-safe:group-hover:rotate-0 motion-safe:group-hover:shadow-[0_16px_32px_var(--mel-shadow)] ${tilts[index % tilts.length]} ${paperTransition}`}
                >
                  <div
                    className={`${slots[index % slots.length]} text-mel-slot-label flex aspect-square w-full items-center justify-center px-3 text-center text-sm`}
                  >
                    {text.photoSlot}
                  </div>
                  <figcaption className="mt-3">
                    <span className="font-mel-mono text-mel-ink-muted block text-xs">
                      {item.callNumber} · {text.subject}
                    </span>
                    <h3 className="font-mel-serif text-2xl leading-[1.2] font-normal">
                      {text.title}
                    </h3>
                    <span className="text-mel-ink-soft block text-[15px]">
                      {text.line}
                    </span>
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ul>
      )}
    </SectionBand>
  );
};
