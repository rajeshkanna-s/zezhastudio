import { NextResponse, type NextRequest } from "next/server";

const RESERVED_SUBDOMAINS = new Set(["www", "builder", "app", "admin"]);

export function proxy(request: NextRequest) {
  const host = (request.headers.get("host") || "").split(":")[0].toLowerCase();
  const platformDomain = (process.env.NEXT_PUBLIC_PLATFORM_DOMAIN || "zezha.in").toLowerCase();
  const suffix = `.${platformDomain}`;

  if (host.endsWith(suffix)) {
    const sub = host.slice(0, -suffix.length);
    const url = request.nextUrl;
    const isAsset = url.pathname.startsWith("/_next") || url.pathname.startsWith("/stock") || url.pathname.startsWith("/icons") || url.pathname.includes(".");
    if (sub && !sub.includes(".") && !RESERVED_SUBDOMAINS.has(sub) && !isAsset && !url.pathname.startsWith("/s/")) {
      const rewriteUrl = url.clone();
      const rest = url.pathname === "/" ? "" : url.pathname;
      rewriteUrl.pathname = `/s/${sub}${rest}`;
      return NextResponse.rewrite(rewriteUrl);
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|stock/|icons/).*)"],
};
