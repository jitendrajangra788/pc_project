import fs from "fs";
import path from "path";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

/** Dev only: mirror edits in css/ and js/ into public/ so the served files never go stale. */
function watchPublicAssets() {
  if (globalThis.__skypcAssetWatch) return;
  globalThis.__skypcAssetWatch = true;
  for (const dir of ["css", "js"]) {
    const src = path.join(process.cwd(), dir);
    if (!fs.existsSync(src)) continue;
    fs.watch(src, { recursive: true }, (_event, name) => {
      if (!name) return;
      const from = path.join(src, name);
      const to = path.join(process.cwd(), "public", dir, name);
      try {
        if (!fs.existsSync(from) || !fs.statSync(from).isFile()) return;
        fs.mkdirSync(path.dirname(to), { recursive: true });
        // Write to a temp file then rename, so a request mid-copy never gets a half-written stylesheet.
        const tmp = `${to}.tmp-${process.pid}`;
        fs.copyFileSync(from, tmp);
        try {
          fs.renameSync(tmp, to);
        } catch {
          fs.copyFileSync(tmp, to);
          fs.rmSync(tmp, { force: true });
        }
      } catch (error) {
        console.warn(`[assets] sync failed for ${dir}/${name}`, error.message);
      }
    });
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  trailingSlash: false,
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  // Force metadata into <head> for crawlers (Ahrefs, etc.) — not streamed into body.
  htmlLimitedBots: /.*/,
  // Keep legacy HTML readable from serverless functions on Vercel.
  outputFileTracingIncludes: {
    "/*": [
      "./index.html",
      "./about/**/*",
      "./amc/**/*",
      "./blog/**/*",
      "./book/**/*",
      "./contact/**/*",
      "./faqs/**/*",
      "./services/**/*",
      "./coming-soon/**/*",
      "./admin/index.html"
    ]
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Permissions-Policy",
            value: "geolocation=(self)"
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "base-uri 'self'",
              "object-src 'none'",
              "frame-ancestors 'self'",
              "form-action 'self' https:",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://www.google.com https://maps.googleapis.com https://maps.gstatic.com https://checkout.razorpay.com https://cdn.razorpay.com https://embed.tawk.to https://cdn.jsdelivr.net https://connect.facebook.net",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://embed.tawk.to https://cdn.jsdelivr.net",
              "font-src 'self' https://fonts.gstatic.com data:",
              "img-src 'self' data: blob: https:",
              "connect-src 'self' https: wss:",
              "frame-src 'self' https://www.googletagmanager.com https://www.google.com https://maps.google.com https://maps.googleapis.com https://www.youtube.com https://www.youtube-nocookie.com https://api.razorpay.com https://checkout.razorpay.com https://cdn.razorpay.com https://embed.tawk.to https://tawk.to https://va.tawk.to",
              "media-src 'self' https: data: blob:",
              "worker-src 'self' blob:"
            ].join("; ")
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff"
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin"
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains"
          }
        ]
      },
      {
        source: "/partner",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=300, stale-while-revalidate=86400"
          }
        ]
      },
      {
        source: "/partner/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable"
          }
        ]
      },
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable"
          }
        ]
      },
      {
        source: "/css/:path*",
        headers: [
          {
            key: "Cache-Control",
            // ?v= is a content hash (lib/asset-version.js) — allow refresh after deploy (do not use immutable).
            value: "public, max-age=86400, must-revalidate"
          }
        ]
      },
      {
        source: "/js/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, must-revalidate"
          }
        ]
      },
      {
        source: "/uploads/:path*",
        headers: [
          {
            key: "Cache-Control",
            // No immutable — a prior 404 must be allowed to refresh after uploads go live.
            value: "public, max-age=86400, stale-while-revalidate=604800"
          }
        ]
      },
      {
        source: "/favicon.ico",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable"
          }
        ]
      }
    ];
  },
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/blog/index.html", destination: "/blog", permanent: true },
      { source: "/services/index.html", destination: "/services", permanent: true },
      { source: "/book/index.html", destination: "/book", permanent: true },
      { source: "/about/index.html", destination: "/about", permanent: true },
      { source: "/amc/index.html", destination: "/amc", permanent: true },
      { source: "/faqs/index.html", destination: "/faqs", permanent: true },
      { source: "/contact/index.html", destination: "/contact", permanent: true },
      { source: "/privacy/index.html", destination: "/privacy", permanent: true },
      { source: "/terms/index.html", destination: "/terms", permanent: true },
      { source: "/refund/index.html", destination: "/refund", permanent: true },
      { source: "/privacy-policy", destination: "/privacy", permanent: true },
      { source: "/privacy-policy/", destination: "/privacy", permanent: true },
      { source: "/terms-and-conditions", destination: "/terms", permanent: true },
      { source: "/terms-and-conditions/", destination: "/terms", permanent: true },
      { source: "/refund-policy", destination: "/refund", permanent: true },
      { source: "/refund-policy/", destination: "/refund", permanent: true },
      { source: "/about-us", destination: "/about", permanent: true },
      { source: "/about-us/", destination: "/about", permanent: true },
      { source: "/contact-us", destination: "/contact", permanent: true },
      { source: "/contact-us/", destination: "/contact", permanent: true },
      // Legacy WordPress /services/* URLs → primary SEO pages
      { source: "/services/laptop-services", destination: "/blog/laptop-repair-in-jaipur-2", permanent: true },
      { source: "/services/apple-services", destination: "/blog/macbook-repair-in-jaipur", permanent: true },
      { source: "/services/computer-services", destination: "/blog/computer-repair-jaipur", permanent: true },
      {
        source: "/services/cctv-services",
        destination: "/blog/cctv-service-in-jaipur-installation-repair-maintenance-by-skypc",
        permanent: true
      },
      { source: "/services/printer-services", destination: "/blog/printer-repair-in-jaipur", permanent: true },
      { source: "/services/wifi-services", destination: "/blog/networking-services-jaipur", permanent: true },
      {
        source: "/services/amc-services",
        destination: "/blog/computer-amc-services-in-jaipur-why-skypc-is-the-trusted-choice-for-businesses",
        permanent: true
      },
      {
        source: "/services/custom-pc-build",
        destination: "/blog/custom-pc-build-gaming-workstation-jaipur",
        permanent: true
      },
      { source: "/services/data-recovery-services", destination: "/services", permanent: true },
      { source: "/services/:slug+", destination: "/services", permanent: true },
      // Legacy WordPress taxonomy archives (/tag/*, /category/*, /author/*)
      { source: "/tag/:slug*", destination: "/blog", permanent: true },
      { source: "/category/:slug*", destination: "/blog", permanent: true },
      { source: "/author/:slug*", destination: "/blog", permanent: true },
      { source: "/coming-soon/index.html", destination: "/coming-soon", permanent: true },
      { source: "/blog/:slug.html", destination: "/blog/:slug", permanent: true },
      { source: "/admin/index.html", destination: "/admin", permanent: true },
      // Consolidate MacBook repair keyword equity onto the primary ranking URL
      {
        source: "/blog/apple-macbook-repair-jaipur",
        destination: "/blog/macbook-repair-in-jaipur",
        permanent: true
      },
      {
        source: "/blog/macbook-repair-in-jaipur-apple-laptop-service-near-me-skypc",
        destination: "/blog/macbook-repair-in-jaipur",
        permanent: true
      },
      // Consolidate laptop repair keyword equity onto the primary ranking URL
      ...[
        "laptop-repair-in-jaipur",
        "laptop-repair-jaipur",
        "laptop-repair-service-jaipur",
        "laptop-repair-service-in-jaipur-professional-laptop-repair-service-skypc",
        "best-laptop-repair-service-in-jaipur-professional-repairs-at-your-doorstep",
        "laptop-services"
      ].map((slug) => ({
        source: `/blog/${slug}`,
        destination: "/blog/laptop-repair-in-jaipur-2",
        permanent: true
      })),
      // Consolidate computer repair keyword equity onto the primary ranking URL
      ...[
        "computer-repair-in-jaipur",
        "computer-repair-in-jaipur-2",
        "computer-repair-in-jaipur-expert-desktop-pc-repair-services-by-skypc",
        "best-laptop-repair-in-jaipur",
        "best-computer-laptop-repair-in-jaipur-fast-reliable-doorstep-service-by-skypc",
        "top-cybersecurity-practices-for-everyday-users",
        "computer-services"
      ].map((slug) => ({
        source: `/blog/${slug}`,
        destination: "/blog/computer-repair-jaipur",
        permanent: true
      })),
      { source: "/blog/printer-services", destination: "/blog/printer-repair-in-jaipur", permanent: true },
      { source: "/blog/wifi-services", destination: "/blog/networking-services-jaipur", permanent: true },
      {
        source: "/blog/amc-services",
        destination: "/blog/computer-amc-services-in-jaipur-why-skypc-is-the-trusted-choice-for-businesses",
        permanent: true
      },
      // Consolidate individual area pages into the single All Jaipur Locations guide
      ...[
        "laptop-computer-repair-malviya-nagar-jaipur",
        "laptop-computer-repair-vaishali-nagar-jaipur",
        "laptop-computer-repair-mansarovar-jaipur",
        "laptop-computer-repair-c-scheme-jaipur",
        "laptop-computer-repair-jagatpura-jaipur",
        "laptop-computer-repair-tonk-road-jaipur"
      ].map((slug) => ({
        source: `/blog/${slug}`,
        destination: "/blog/doorstep-it-laptop-cctv-repair-all-jaipur-locations",
        permanent: true
      }))
    ];
  }
};

export default function config(phase) {
  if (phase === PHASE_DEVELOPMENT_SERVER) watchPublicAssets();
  return nextConfig;
}
