import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";
import { getRequestHost, isAdminLandingHost, SITE_URL } from "@/lib/site";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { pathname, search } = req.nextUrl;
  const host = getRequestHost(req);
  const isLoggedIn = !!req.auth;

  // admin.skypc.in → partner landing (NOT the CMS /admin desk)
  if (isAdminLandingHost(host)) {
    // Never expose CMS routes on this subdomain.
    if (pathname.startsWith("/admin") || pathname.startsWith("/api/cms")) {
      return NextResponse.redirect(new URL("/", SITE_URL));
    }

    if (
      pathname.startsWith("/api/") ||
      pathname.startsWith("/_next") ||
      pathname === "/favicon.ico" ||
      pathname.startsWith("/images") ||
      pathname.startsWith("/partner") ||
      pathname.startsWith("/favicon")
    ) {
      return NextResponse.next();
    }

    const rewriteUrl = req.nextUrl.clone();
    if (pathname === "/" || pathname === "") {
      rewriteUrl.pathname = "/partner";
    } else {
      rewriteUrl.pathname = "/partner" + pathname;
    }
    rewriteUrl.search = search;
    return NextResponse.rewrite(rewriteUrl);
  }

  if (pathname.startsWith("/admin/login")) {
    if (isLoggedIn) {
      return NextResponse.redirect(new URL("/admin", req.url));
    }
    return NextResponse.next();
  }

  if ((pathname.startsWith("/admin") || pathname.startsWith("/api/cms")) && !isLoggedIn) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const login = new URL("/admin/login", req.url);
    login.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(login);
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/",
    "/partner",
    "/partner/:path*",
    "/admin/:path*",
    "/api/cms/:path*",
    "/((?!_next/static|_next/image|favicon.ico|images/|.*\\..*).*)"
  ]
};
