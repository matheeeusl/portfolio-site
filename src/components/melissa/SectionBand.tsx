import type { ReactNode } from "react";

interface SectionBandProps {
  id: string;
  /** The id of the section's heading, which names the region. */
  labelledBy: string;
  /** The background: sections alternate bg and surface; Special Collections is band. */
  tone?: "bg" | "surface" | "band";
  children: ReactNode;
}

const tones = {
  bg: "bg-mel-bg",
  surface: "bg-mel-surface",
  band: "bg-mel-band mel-on-band",
};

/** A full-width section of her Site with the shared container: 1160px wide, 88px vertical padding. */
export const SectionBand = ({
  id,
  labelledBy,
  tone = "bg",
  children,
}: SectionBandProps) => (
  <section
    id={id}
    aria-labelledby={labelledBy}
    className={`${tones[tone]} scroll-mt-24`}
  >
    <div className="mx-auto max-w-[1160px] px-5 py-16 md:px-8 md:py-[88px]">
      {children}
    </div>
  </section>
);
