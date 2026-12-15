/**
 * Fix imported WP blogs:
 * - Point media URLs at jeetu.skypc.in (Hostinger) instead of www (Next.js)
 * - Decode HTML entities in titles/excerpts
 * - Rewrite wp-content links inside body HTML
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const MEDIA_HOST = "https://jeetu.skypc.in";

function decodeEntities(text) {
  return String(text || "")
    .replace(/&#(\d+);/g, (_, n) => {
      try {
        return String.fromCharCode(Number(n));
      } catch {
        return "";
      }
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => {
      try {
        return String.fromCharCode(parseInt(h, 16));
      } catch {
        return "";
      }
    })
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#039;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function rewriteMediaUrl(url) {
  if (!url) return url;
  return String(url)
    .replace(/^https?:\/\/(www\.)?skypc\.in(?=\/wp-content\/)/i, MEDIA_HOST)
    .replace(/^https?:\/\/82\.112\.239\.211(?=\/wp-content\/)/i, MEDIA_HOST);
}

function rewriteBodyHtml(html) {
  return String(html || "")
    .replace(/https?:\/\/(www\.)?skypc\.in(\/wp-content\/)/gi, `${MEDIA_HOST}$2`)
    .replace(/https?:\/\/82\.112\.239\.211(\/wp-content\/)/gi, `${MEDIA_HOST}$1`)
    .replace(/\\/g, "/");
}

function titleFromSlug(slug) {
  return String(slug || "")
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

async function main() {
  const rows = await prisma.blogPost.findMany({
    where: {
      OR: [
        { category: "Imported" },
        { coverImageUrl: { contains: "wp-content" } },
        { body: { contains: "wp-content" } }
      ]
    }
  });

  console.log(`Fixing ${rows.length} posts…`);
  let n = 0;
  for (const row of rows) {
    let title = decodeEntities(row.title);
    if (!title || title.length < 3 || /^[&|.\s]+$/.test(title)) {
      title = titleFromSlug(row.slug);
    }
    const excerpt = decodeEntities(row.excerpt).slice(0, 400);
    const coverImageUrl = rewriteMediaUrl(row.coverImageUrl) || "/images/laptop-repair.jpg";
    const body = rewriteBodyHtml(row.body);

    await prisma.blogPost.update({
      where: { id: row.id },
      data: {
        title: title.slice(0, 200),
        excerpt,
        coverImageUrl,
        coverAlt: title.slice(0, 120),
        body,
        seoTitle: title.slice(0, 70),
        seoDescription: (excerpt || title).slice(0, 160)
      }
    });
    n += 1;
    console.log(`ok  ${row.slug}`);
  }
  console.log(`\nUpdated ${n}. Restart PM2 / wait cache, then refresh /blog`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
