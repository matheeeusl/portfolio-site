import { notFound } from "next/navigation";

/**
 * Where Auth.js sends a refused sign-in (src/auth.ts `pages.error`): anyone
 * but the Owner. A plain 404, so Backstage doesn't advertise itself.
 */
export default function DeniedPage(): never {
  notFound();
}
