import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { LOCALE_COOKIE, defaultLocale, isLocale, locales, matchLocale } from "@/lib/i18n";

/**
 * Locale routing (Next.js 16 renamed `middleware.ts` to `proxy.ts`; behaviour is identical).
 * `/` and any path without a locale prefix redirect to the visitor's locale:
 * saved cookie → Accept-Language → default `en`.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const hasLocale = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
  if (hasLocale) return NextResponse.next();

  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  const locale =
    saved && isLocale(saved) ? saved : matchLocale(request.headers.get("accept-language"));

  const url = request.nextUrl.clone();
  url.pathname = `/${locale ?? defaultLocale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip API routes, Admin ERP routes, Next internals and any file with an extension.
  matcher: ["/((?!api|admin|_next|.*\\..*).*)"],
};
