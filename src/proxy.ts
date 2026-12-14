import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { canonicalLocalePath } from "@/i18n/canonicalLocalePath";

// Wrong-case locales (/pt-br, /EN) get a permanent redirect to the canonical
// spelling, keeping the rest of the path and the query string. This has to run
// here: the [locale] segment sets dynamicParams = false, so those paths 404
// before any layout or page could redirect them.
export function proxy(request: NextRequest) {
  const pathname = canonicalLocalePath(request.nextUrl.pathname);
  if (pathname === null) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = pathname;
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image).*)"],
};
