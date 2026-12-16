import { notFound } from "next/navigation";

// Any path under one of her locales (/melissa/en/x) is not found inside her
// Site, so her own 404 renders, in her layout and theme.
export default function NotUnderHerSite(): never {
  notFound();
}
