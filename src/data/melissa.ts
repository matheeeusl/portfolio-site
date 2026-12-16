// Melissa's Site data (#54). Facts that are still unknown are left out (the
// fields are optional), never written as placeholders like "[Year]".
// Text in a language lives in src/i18n/melissa/; this holds the facts.

/**
 * Her status, a library pun. One value drives the hero's Status line and the
 * stamp on the contact slip.
 */
export type MelissaStatus =
  | { kind: "available" }
  /** Employed. `place` is where, when she wants it shown. */
  | { kind: "checkedOut"; place?: string }
  /**
   * At home with Levi. `returnMonth` is when she's back, as YYYY-MM; optional,
   * as there may be no planned return. "placeholder" asks her for it while
   * the Site is under review.
   */
  | { kind: "onHold"; returnMonth?: string | "placeholder" };

export interface MelissaPhoto {
  /** Under public/melissa/. */
  src: string;
  width: number;
  height: number;
}

export interface MelissaData {
  /** Her name as the hero writes it, on two lines. */
  name: { first: string; last: string };
  status: MelissaStatus;
  /** The hero's polaroid. Without it, an empty photo slot shows. */
  portrait?: MelissaPhoto;
}

export const melissa: MelissaData = {
  name: { first: "Melissa Vilhena", last: "Langnier Laureano" },
  status: { kind: "onHold", returnMonth: "placeholder" },
};
