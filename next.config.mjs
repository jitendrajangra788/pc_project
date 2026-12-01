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
      "./admin/index.html",
      "./images/**/*"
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
      }
    ];
  },
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: false },
      { source: "/blog/index.html", destination: "/blog", permanent: false },
      { source: "/services/index.html", destination: "/services", permanent: false },
      { source: "/book/index.html", destination: "/book", permanent: false },
      { source: "/about/index.html", destination: "/about", permanent: false },
      { source: "/amc/index.html", destination: "/amc", permanent: false },
      { source: "/faqs/index.html", destination: "/faqs", permanent: false },
      { source: "/contact/index.html", destination: "/contact", permanent: false },
      { source: "/coming-soon/index.html", destination: "/coming-soon", permanent: false },
      { source: "/blog/:slug.html", destination: "/blog/:slug", permanent: false },
      { source: "/admin/index.html", destination: "/admin", permanent: false }
    ];
  }
};

export default nextConfig;
