import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

/**
 * Sitemap index — robots.txt me declare kiya gaya hai.
 * Asli sitemap /sitemap.xml par hai; ye usi ki taraf point karta hai
 * taaki jo crawlers sitemap_index.xml dhoondte hain unhe 404 na mile.
 */
export async function GET() {
  const base = SITE_URL.replace(/\/$/, "");
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `  <sitemap>\n` +
    `    <loc>${base}/sitemap.xml</loc>\n` +
    `  </sitemap>\n` +
    `</sitemapindex>\n`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400"
    }
  });
}
