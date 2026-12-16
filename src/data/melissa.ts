// Melissa's Site data (#54): the facts. Text in a language lives in
// src/i18n/melissa/. Unknown facts are optional fields; while the Site is
// under review, components show them as bracketed placeholders ("[Year]")
// for her to fill in, and they must all be filled or removed before launch.

import type { MelissaDictionary } from "@/i18n/getDictionary";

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

/** A post in her Catalog: its text is under the same id in the dictionaries. */
export type CatalogEntryId = keyof MelissaDictionary["catalog"]["entries"];

export interface CatalogEntry {
  id: CatalogEntryId;
  /** The Dewey class of the post's subject, e.g. "027.8" (school libraries). */
  callNumber: string;
  /** Years in the post; `end` left out for a single year. Unknown: a placeholder shows. */
  years?: { start: number; end?: number };
}

export interface MelissaData {
  /** Her name as the hero writes it, on two lines. */
  name: { first: string; last: string };
  status: MelissaStatus;
  /** The hero's polaroid. Without it, an empty photo slot shows. */
  portrait?: MelissaPhoto;
  /** Every post she has held, in any order: the Catalog shows newest first. */
  catalog: CatalogEntry[];
}

export const melissa: MelissaData = {
  name: { first: "Melissa Vilhena", last: "Langnier Laureano" },
  status: { kind: "onHold", returnMonth: "placeholder" },
  catalog: [
    { id: "catarinense", callNumber: "027.8", years: { start: 2026 } },
    { id: "fatima", callNumber: "027.8", years: { start: 2024, end: 2025 } },
    { id: "balneario", callNumber: "027.4", years: { start: 2022, end: 2023 } },
    { id: "criativo", callNumber: "372", years: { start: 2021 } },
    { id: "masc", callNumber: "069" },
    { id: "pharmacy", callNumber: "615.4" },
    { id: "bakery", callNumber: "641.8653" },
  ],
};
