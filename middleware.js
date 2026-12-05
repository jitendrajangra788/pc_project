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

/** Edge isolate memory — avoids hitting redirect-map API on every page view. */
const REDIRECT_TTL_MS = 60_000;
let redirectCache = { at: 0, map: null };

async function getRedirectHit(req, pathname) {
  const now = Date.now();
  if (!redirectCache.map || now - redirectCache.at > REDIRECT_TTL_MS) {
    try {
      const mapUrl = new URL("/api/public/redirect-map", req.nextUrl.origin);
      const res = await fetch(mapUrl, {
        headers: { accept: "application/json" },
        next: { revalidate: 60 }
      });
      if (res.ok) {
        const data = await res.json();
        redirectCache = { at: now, map: data?.map || {} };
      } else {
        redirectCache = { at: now, map: redirectCache.map || {} };
      }
    } catch {
      redirectCache = { at: now, map: redirectCache.map || {} };
    }
  }

  const map = redirectCache.map || {};
  return map[pathname] || map[pathname.replace(/\/$/, "") || "/"] || null;
}

function handlePartnerHost(req) {
  const { pathname, search } = req.nextUrl;
  const host = getRequestHost(req);

  if (!isAdminLandingHost(host)) return null;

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

async function handlePublicRedirects(req) {
  const { pathname, search } = req.nextUrl;

  // Main domain: /partner → admin.skypc.in/
  if (pathname === "/partner" || pathname === "/partner/") {
    const toAdmin = new URL("/", ADMIN_LANDING_URL);
    toAdmin.search = search;
    return NextResponse.redirect(toAdmin);
  }

  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next") ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml"
  ) {
    return null;
  }

  const hit = await getRedirectHit(req, pathname);
  if (hit?.to && hit.to !== pathname) {
    const target = hit.to.startsWith("http") ? hit.to : new URL(hit.to, req.url).toString();
    return NextResponse.redirect(target, hit.status === 302 ? 302 : 301);
  }

  return null;
}

const adminGuard = auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth;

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

export default async function middleware(req) {
  const partner = handlePartnerHost(req);
  if (partner) return partner;

  const publicRedirect = await handlePublicRedirects(req);
  if (publicRedirect) return publicRedirect;

  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/cms")) {
    return adminGuard(req);
  }

  // Public pages: skip NextAuth JWT work for faster TTFB.
  return NextResponse.next();
}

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
