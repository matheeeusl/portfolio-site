import { paperTransition } from "./paperMotion";

interface BookplateProps {
  exLibris: string;
  callNumber: string;
  title: string;
  degree: string;
  institution: string;
  year: string;
}

/** One degree as a bookplate: the label pasted inside a book to say whose it is. */
export const Bookplate = ({
  exLibris,
  callNumber,
  title,
  degree,
  institution,
  year,
}: BookplateProps) => (
  // The still wrapper takes the hover, so the card never moves out from under the pointer.
  <div className="group h-full">
    <article
      className={`bg-mel-card border-mel-accent flex h-full flex-col items-center gap-1.5 rounded border px-7 py-9 text-center shadow-[inset_0_0_0_6px_var(--mel-card),inset_0_0_0_7px_var(--mel-accent)] motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:-rotate-[0.3deg] ${paperTransition}`}
    >
      <p className="font-mel-mono text-mel-accent text-xs tracking-[0.12em]">
        {exLibris} · {callNumber}
      </p>
      <h3 className="font-mel-serif text-mel-text mt-1 text-[32px] leading-[1.1] font-normal md:text-4xl">
        {title}
      </h3>
      <p className="text-mel-body italic">{degree}</p>
      <p className="font-mel-mono text-mel-muted mt-2 text-[13px]">
        {institution} · {year}
      </p>
    </article>
  </div>
);
