import { paperTransition } from "./paperMotion";

interface IndexCardProps {
  callNumber: string;
  subject: string;
  years: string;
  role: string;
  place: string;
  text: string;
  /** The newest card: a terracotta top band instead of the soft one. */
  featured?: boolean;
}

/** One post as a library index card: ruled paper, a top band and a punch hole. */
export const IndexCard = ({
  callNumber,
  subject,
  years,
  role,
  place,
  text,
  featured = false,
}: IndexCardProps) => (
  // The still wrapper takes the hover, so the card never moves out from under the pointer.
  <div className="group h-full">
    <article
      className={`bg-mel-card relative h-full rounded-lg border-t-[6px] bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_31px,var(--mel-rule)_31px,var(--mel-rule)_32px)] px-7 pt-5 pb-7 shadow-[0_2px_0_var(--mel-line)] motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:-rotate-[0.4deg] motion-safe:group-hover:shadow-[0_2px_0_var(--mel-line),0_14px_28px_var(--mel-shadow)] ${paperTransition} ${
        featured ? "border-mel-accent" : "border-mel-soft-top"
      }`}
    >
      <div className="font-mel-mono text-mel-muted flex justify-between gap-3 text-xs">
        <span>
          {callNumber} LAU · {subject}
        </span>
        <span className="text-mel-accent shrink-0">{years}</span>
      </div>
      <h3 className="font-mel-serif text-mel-text mt-2 text-[30px] leading-[1.15] font-normal">
        {role}
      </h3>
      <p className="text-mel-muted mb-2.5">{place}</p>
      <p className="text-mel-body mb-6">{text}</p>
      <span
        data-punch-hole
        aria-hidden="true"
        className="bg-mel-bg border-mel-line absolute bottom-3 left-1/2 -ml-[7px] size-3.5 rounded-full border"
      />
    </article>
  </div>
);
