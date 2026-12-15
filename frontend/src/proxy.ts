import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  CATEGORY_ROOT_SLUGS,
  CATEGORY_SLUG_ALIASES,
} from "@/lib/categories";
import { categoryHref } from "@/lib/paths";

/**
 * Preserve SEO URLs from WordPress:
 * - strip trailing slash (except root)
 * - strip legacy permalink "%20" / trailing space artifact
 * - map bare category roots (`/humor`, `/humor/page/2`) → `/category/...`
 */
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  let pathname = url.pathname;

  if (pathname.includes("%20") || pathname.endsWith("/ ") || pathname.endsWith("/\u00a0")) {
    pathname = pathname.replace(/%20/g, "").replace(/\/+$/, "");
    url.pathname = pathname || "/";
    return NextResponse.redirect(url, 308);
  }

  if (pathname.length > 1 && pathname.endsWith("/")) {
    url.pathname = pathname.replace(/\/+$/, "");
    return NextResponse.redirect(url, 308);
  }

  const categoryRedirect = bareCategoryRedirectPath(pathname);
  if (categoryRedirect) {
    url.pathname = categoryRedirect;
    return NextResponse.redirect(url, 308);
  }

  return NextResponse.next();
}

/** `/avto` → `/category/avto`, `/technologies/page/2` → `/category/technologies/page/2` */
function bareCategoryRedirectPath(pathname: string): string | null {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) return null;

  const raw = segments[0];
  const slug = CATEGORY_SLUG_ALIASES[raw] ?? raw;
  if (!CATEGORY_ROOT_SLUGS.has(slug)) return null;

  if (segments.length === 1) {
    return categoryHref(slug);
  }

  if (
    segments.length === 3 &&
    segments[1] === "page" &&
    /^\d+$/.test(segments[2])
  ) {
    const page = Number(segments[2]);
    if (page === 1) return categoryHref(slug);
    if (page >= 2) return categoryHref(slug, page);
  }

  return null;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
