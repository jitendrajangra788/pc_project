import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";
import {
  ADMIN_LANDING_URL,
  getRequestHost,
  isAdminLandingHost,
  SITE_URL
} from "@/lib/site";
import { isServiceFlowPath } from "@/lib/service-flow-path";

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
const REDIRECT_FETCH_MS = 700;
let redirectCache = { at: 0, map: null, inflight: null };

async function refreshRedirectCache(req) {
  const mapUrl = new URL("/api/public/redirect-map", req.nextUrl.origin);
  const res = await fetch(mapUrl, {
    headers: { accept: "application/json" },
    next: { revalidate: 60 },
    signal: AbortSignal.timeout(REDIRECT_FETCH_MS)
  });
  if (!res.ok) throw new Error(`redirect-map ${res.status}`);
  const data = await res.json();
  redirectCache = { at: Date.now(), map: data?.map || {}, inflight: null };
  return redirectCache.map;
}

async function getRedirectHit(req, pathname) {
  const now = Date.now();
  const stale = redirectCache.map;
  const freshEnough = stale && now - redirectCache.at <= REDIRECT_TTL_MS;

  if (!freshEnough) {
    // Never block page navigation on a slow Neon-backed redirect map.
    if (stale) {
      if (!redirectCache.inflight) {
        redirectCache.inflight = refreshRedirectCache(req).catch(() => {
          redirectCache.at = Date.now();
          redirectCache.inflight = null;
          return redirectCache.map || {};
        });
      }
    } else if (!redirectCache.inflight) {
      redirectCache.inflight = refreshRedirectCache(req)
        .catch(() => {
          redirectCache = { at: Date.now(), map: {}, inflight: null };
          return {};
        });
      try {
        await redirectCache.inflight;
      } catch {
        // already handled
      }
    } else {
      try {
        await Promise.race([
          redirectCache.inflight,
          new Promise((resolve) => setTimeout(resolve, REDIRECT_FETCH_MS))
        ]);
      } catch {
        // ignore
      }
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

  // Static assets must not be rewritten to /partner/... (that broke /partner/cards/*.jpg).
  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next") ||
    pathname === "/favicon.ico" ||
    pathname.startsWith("/images") ||
    pathname.startsWith("/partner/") ||
    pathname.startsWith("/uploads") ||
    pathname.startsWith("/favicon") ||
    /\.[a-z0-9]{2,8}$/i.test(pathname)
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

  // On www/apex: send /partner → admin.skypc.in.
  // On Vercel / localhost: keep /partner so we can preview the Next landing.
  if (pathname === "/partner" || pathname === "/partner/") {
    const host = getRequestHost(req);
    const isPreviewHost =
      host.endsWith(".vercel.app") ||
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "admin.localhost";
    if (!isPreviewHost) {
      const toAdmin = new URL("/", ADMIN_LANDING_URL);
      toAdmin.search = search;
      return NextResponse.redirect(toAdmin);
    }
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
  const host = getRequestHost(req);
  const { pathname, search } = req.nextUrl;

  // Apex skypc.in → www.skypc.in (one canonical host for SEO / Ads / Search Console).
  if (host === "skypc.in") {
    const target = new URL(pathname || "/", SITE_URL);
    target.search = search;
    return NextResponse.redirect(target, 301);
  }

  const partner = handlePartnerHost(req);
  if (partner) return partner;

  // Uppercase public paths → lowercase (SEO: avoid duplicate URLs).
  if (
    pathname !== pathname.toLowerCase() &&
    !pathname.startsWith("/admin") &&
    !pathname.startsWith("/api/") &&
    !pathname.startsWith("/_next")
  ) {
    const lower = req.nextUrl.clone();
    lower.pathname = pathname.toLowerCase();
    lower.search = search;
    return NextResponse.redirect(lower, 301);
  }

  // Trailing slash → no slash (except "/").
  if (pathname.length > 1 && pathname.endsWith("/")) {
    const trimmed = req.nextUrl.clone();
    trimmed.pathname = pathname.replace(/\/+$/, "") || "/";
    trimmed.search = search;
    return NextResponse.redirect(trimmed, 308);
  }

  const publicRedirect = await handlePublicRedirects(req);
  if (publicRedirect) return publicRedirect;

  if (pathname.startsWith("/admin") || pathname.startsWith("/api/cms")) {
    return adminGuard(req);
  }

  // Booking-flow shells are noindex — reinforce for crawlers that skip meta.
  const flowSegments = pathname.split("/").filter(Boolean);
  if (isServiceFlowPath(flowSegments)) {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, follow");
    return res;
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
    "/((?!_next/static|_next/image|favicon.ico|images/|uploads/|.*\\..*).*)"
  ]
};
