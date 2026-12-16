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

/** A degree in her Education: its text is under the same id in the dictionaries. */
export type EducationEntryId = keyof MelissaDictionary["education"]["entries"];

export interface EducationEntry {
  id: EducationEntryId;
  /** The Dewey class of the degree's field, e.g. "020.711" (library science education). */
  callNumber: string;
  /** The year she finished. Unknown: a placeholder shows. */
  year?: number;
}

/** A skill on her Shelf: its label is under the same id in the dictionaries. */
export type SkillId = keyof MelissaDictionary["shelf"]["skills"];

/** An item in her Special Collections: its text is under the same id in the dictionaries. */
export type CollectionItemId = keyof MelissaDictionary["collections"]["items"];

export interface CollectionItem {
  id: CollectionItemId;
  /** The Dewey class of the item's subject, e.g. "788.62" (clarinet). */
  callNumber: string;
}

/** A profile on a social site: where it is and how it reads on the slip. */
export interface MelissaProfile {
  url: string;
  handle: string;
}

/** How to reach her, on the Circulation desk's slip. */
export interface MelissaContact {
  email: string;
  linkedin: MelissaProfile;
  instagram: MelissaProfile;
}

export interface MelissaData {
  /** Her name as the hero writes it, on two lines. */
  name: { first: string; last: string };
  /**
   * Her name as a library authority record heading, with her birth year only
   * (never the full date): the footer's signature.
   */
  authorityHeading: string;
  status: MelissaStatus;
  /** The hero's polaroid. Without it, an empty photo slot shows. */
  portrait?: MelissaPhoto;
  /** Every post she has held, in any order: the Catalog shows newest first. */
  catalog: CatalogEntry[];
  /** Her degrees, in the order the Education section shows them. */
  education: EducationEntry[];
  /** Her main skills, one spine each, left to right. The first is the featured spine. */
  shelf: SkillId[];
  /** Her life beyond the library, one polaroid each, all shown (no cap). */
  collections: CollectionItem[];
  contact: MelissaContact;
}

export const melissa: MelissaData = {
  name: { first: "Melissa Vilhena", last: "Langnier Laureano" },
  authorityHeading: "Laureano, Melissa Vilhena Langnier, 1997-",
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
  education: [
    { id: "libraryScience", callNumber: "020.711" },
    { id: "pedagogy", callNumber: "370.711" },
    { id: "libraryManagement", callNumber: "025.1" },
  ],
  shelf: [
    "storytelling",
    "cataloguing",
    "pergamum",
    "biblivre",
    "libraryManagement",
    "youthServices",
    "digitalLibraries",
    "lessonPlanning",
    "artCataloguing",
    "compounding",
    "cakeMaking",
  ],
  collections: [
    { id: "clarinet", callNumber: "788.62" },
    { id: "church", callNumber: "268" },
    { id: "desserts", callNumber: "641.86" },
    { id: "chocolate", callNumber: "641.6374" },
  ],
  contact: {
    email: "melissavll@hotmail.com",
    linkedin: {
      url: "https://www.linkedin.com/in/melissa-vilhena-a92888245/",
      handle: "melissa-vilhena",
    },
    instagram: {
      url: "https://www.instagram.com/melissavll/",
      handle: "@melissavll",
    },
  },
};
