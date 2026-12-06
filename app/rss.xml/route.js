import { listPublishedBlogPosts } from "@/lib/blog";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const revalidate = 300;

function escapeXml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const posts = await listPublishedBlogPosts();
  const items = posts
    .slice(0, 50)
    .map((post) => {
      const link = `${SITE_URL}/blog/${post.slug}`;
      const date = post.publishedAt ? new Date(post.publishedAt).toUTCString() : new Date().toUTCString();
      return `<item>
  <title>${escapeXml(post.title)}</title>
  <link>${escapeXml(link)}</link>
  <guid isPermaLink="true">${escapeXml(link)}</guid>
  <pubDate>${escapeXml(date)}</pubDate>
  <description>${escapeXml(post.seoDescription || post.excerpt || post.title)}</description>
  ${post.category ? `<category>${escapeXml(post.category)}</category>` : ""}
</item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(SITE_NAME)} Blog</title>
    <link>${SITE_URL}/blog</link>
    <description>Doorstep tech guides from SKYPC Jaipur — laptop repair, CCTV, Wi-Fi and AMC tips.</description>
    <language>en-in</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    ${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600"
    }
  });
}
