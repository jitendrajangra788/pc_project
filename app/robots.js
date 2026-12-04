export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/admin/",
          "/api/",
          "/account",
          "/account/",
          "/coming-soon",
          "/partner"
        ]
      }
    ],
    sitemap: "https://skypc.in/sitemap.xml",
    host: "https://skypc.in"
  };
}
