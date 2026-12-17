import Image from "next/image";
import type { MelissaLocale } from "@/types";
import { melissa } from "@/data/melissa";
import { getDictionary } from "@/i18n/getDictionary";
import { melissaClickTarget } from "@/lib/analytics/clickTarget";
import { ButtonLink } from "./ButtonLink";
import { ownerSitePath } from "./ownerSitePath";
import { statusLine } from "./statusLine";
import { paperTransition, pauseSwayOnHover } from "./paperMotion";

interface HeroProps {
  locale: MelissaLocale;
}

/** The top of her page: tilted polaroid, name, lead, catalog record and two buttons. */
export const Hero = ({ locale }: HeroProps) => {
  const { hero } = getDictionary("melissa", locale);
  const { name, portrait, status } = melissa;

  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="mx-auto flex max-w-[1160px] scroll-mt-24 flex-wrap items-center gap-12 px-5 pt-10 pb-16 md:gap-16 md:px-8 md:pt-14 md:pb-24"
    >
      <div className="flex min-w-0 flex-[1_1_300px] justify-center">
        <div
          className={`group motion-safe:animate-mel-sway-polaroid w-full max-w-[360px] ${pauseSwayOnHover}`}
        >
          <div
            data-polaroid
            className={`bg-mel-polaroid w-full -rotate-[2.5deg] rounded-md p-4 pb-14 shadow-[0_18px_40px_var(--mel-shadow)] motion-safe:group-hover:-translate-y-1.5 motion-safe:group-hover:-rotate-1 motion-safe:group-hover:shadow-[0_28px_56px_var(--mel-shadow)] ${paperTransition}`}
          >
            {portrait ? (
              <Image
                src={portrait.src}
                alt={hero.portraitAlt}
                width={portrait.width}
                height={portrait.height}
                priority
                sizes="(min-width: 768px) 328px, 80vw"
                className="aspect-square w-full rounded-xs object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="bg-mel-slot aspect-square w-full rounded-xs"
              />
            )}
          </div>
        </div>
      </div>

      <div className="flex min-w-0 flex-[1.4_1_480px] flex-col gap-[18px]">
        <p className="font-mel-mono text-mel-accent text-[13px]">
          {hero.kicker}
        </p>
        <h1
          id="hero-title"
          className="font-mel-serif text-[52px] leading-[0.98] font-normal tracking-[-0.01em] md:text-[78px]"
        >
          {name.first} <em className="text-mel-accent block">{name.last}</em>
        </h1>
        <p className="text-mel-soft max-w-[540px] text-lg md:text-xl">
          {hero.lead}
        </p>

        <dl
          aria-label={hero.record.label}
          className="border-mel-dash font-mel-mono text-mel-soft mt-1 grid max-w-[540px] grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-lg border border-dashed px-[18px] py-[14px] text-[13px]"
        >
          <dt className="text-mel-muted">{hero.record.subjects}</dt>
          <dd>{hero.record.subjectsValue}</dd>
          <dt className="text-mel-muted">{hero.record.languages}</dt>
          <dd>{hero.record.languagesValue}</dd>
          <dt className="text-mel-muted">{hero.record.family}</dt>
          <dd>
            {hero.record.familyValue}{" "}
            <a
              href={ownerSitePath(locale)}
              data-click-target={melissaClickTarget.otherSite("family")}
              className="text-mel-accent focus-visible:outline-mel-accent rounded-xs underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {hero.record.familyLink}
              <span aria-hidden="true"> →</span>
            </a>
          </dd>
          <dt className="text-mel-muted">{hero.record.status}</dt>
          <dd className="text-mel-accent font-medium">
            {statusLine(status, locale)}
          </dd>
        </dl>

        <div className="mt-1.5 flex flex-wrap gap-3">
          <ButtonLink
            href="#catalog"
            clickTarget={melissaClickTarget.section("catalog")}
          >
            {hero.browse}
          </ButtonLink>
          <ButtonLink
            href="#contact"
            variant="secondary"
            clickTarget={melissaClickTarget.section("contact")}
          >
            {hero.contact}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
};
