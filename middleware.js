import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";
import {
  ADMIN_LANDING_URL,
  getRequestHost,
  isAdminLandingHost,
  SITE_URL
} from "@/lib/site";

if (process.env.VERCEL) {
  const authUrl = String(process.env.AUTH_URL || process.env.NEXTAUTH_URL || "");
  if (/localhost|127\.0\.0\.1/i.test(authUrl)) {
    delete process.env.AUTH_URL;
    delete process.env.NEXTAUTH_URL;
  }
}

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { pathname, search } = req.nextUrl;
  const host = getRequestHost(req);
  const isLoggedIn = !!req.auth;

  // admin.skypc.in → partner landing at "/" (browser URL never shows /partner)
  if (isAdminLandingHost(host)) {
    // Never expose CMS routes on this subdomain.
    if (pathname.startsWith("/admin") || pathname.startsWith("/api/cms")) {
      const toMain = new URL("/", SITE_URL);
      toMain.search = search;
      return NextResponse.redirect(toMain);
    }

    // Clean URL: /partner → /
    if (pathname === "/partner" || pathname === "/partner/") {
      const home = req.nextUrl.clone();
      home.pathname = "/";
      return NextResponse.redirect(home);
    }

    if (
      pathname.startsWith("/api/") ||
      pathname.startsWith("/_next") ||
      pathname === "/favicon.ico" ||
      pathname.startsWith("/images") ||
      pathname.startsWith("/favicon")
    ) {
      return NextResponse.next();
    }

    // Internally serve partner page; keep public URL as admin.skypc.in/
    const rewriteUrl = req.nextUrl.clone();
    if (pathname === "/" || pathname === "") {
      rewriteUrl.pathname = "/partner";
    } else {
      rewriteUrl.pathname = "/partner" + pathname;
    }
    rewriteUrl.search = search;
    return NextResponse.rewrite(rewriteUrl);
  }

  // Main domain: /partner → admin.skypc.in/
  if (pathname === "/partner" || pathname === "/partner/") {
    const toAdmin = new URL("/", ADMIN_LANDING_URL);
    toAdmin.search = search;
    return NextResponse.redirect(toAdmin);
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

  // Service-flow deep links (/laptop-repair/…) are handled by app/[...slug]
  // so client history updates do not rewrite away to `/` (which bounced users home).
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
