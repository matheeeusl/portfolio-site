import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { localeRedirect } from "@/i18n/localeRedirect";

// MatheusLocale redirects (see localeRedirect), keeping the query string:
// - `/` and `/matheus` → the Owner's Site default locale (307);
// - old root paths (/en, /pt-BR/...) and wrong case (/pt-br, /Matheus/EN) →
//   the canonical /matheus/{locale} path in one hop (308). This has to run
//   here: the [locale] segment sets dynamicParams = false, so those paths 404
//   before any layout or page could redirect them.
export function proxy(request: NextRequest) {
  const redirect = localeRedirect(request.nextUrl.pathname);
  if (redirect === null) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = redirect.pathname;
  return NextResponse.redirect(url, redirect.status);
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image).*)"],
};
