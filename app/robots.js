export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api/", "/coming-soon"]
      }
    ],
    sitemap: "https://skypc.in/sitemap.xml",
    host: "https://skypc.in"
  };
}
