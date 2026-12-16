interface SectionHeaderProps {
  /** The heading's id, for the section's aria-labelledby. */
  id: string;
  /** The catalog entry above the title, e.g. `001 · Abstract`. */
  kicker: string;
  title: string;
  intro?: string;
}

/** Every section of her Site opens with a catalog entry: kicker, title, optional intro. */
export const SectionHeader = ({ id, kicker, title, intro }: SectionHeaderProps) => (
  <div className="mb-10">
    <p className="mb-1.5 font-mel-mono text-[13px] text-mel-accent">{kicker}</p>
    <h2 id={id} className="font-mel-serif text-[40px] leading-none text-mel-text md:text-[52px]">
      {title}
    </h2>
    {intro && <p className="mt-3 max-w-2xl text-base text-mel-soft">{intro}</p>}
  </div>
);
