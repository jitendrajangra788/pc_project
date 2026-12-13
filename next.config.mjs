/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: ["127.0.0.1", "localhost"],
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
            value: "public, max-age=604800, stale-while-revalidate=2592000, immutable"
          }
        ]
      },
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800"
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
      { source: "/coming-soon/index.html", destination: "/coming-soon", permanent: true },
      { source: "/blog/:slug.html", destination: "/blog/:slug", permanent: true },
      { source: "/admin/index.html", destination: "/admin", permanent: true }
    ];
  }
};

export default nextConfig;
