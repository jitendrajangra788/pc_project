/**
 * Import data/wp-blog-posts.json into BlogPost (local Postgres / any DATABASE_URL).
 *   node scripts/import-wp-blog-cache.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const file = path.join(process.cwd(), "data", "wp-blog-posts.json");

function toProxy(url) {
  const s = String(url || "").trim();
  if (!s) return "/images/laptop-repair.jpg";
  if (s.startsWith("/api/wp-media/") || s.startsWith("/images/")) return s;
  const m = s.match(/\/wp-content\/(.+)$/i);
  return m ? `/api/wp-media/${m[1]}` : s;
}

function rewriteBody(html) {
  return String(html || "")
    .replace(/https?:\/\/(?:www\.|jeetu\.)?skypc\.in\/wp-content\/([^"'>\s]+)/gi, "/api/wp-media/$1")
    .replace(/https?:\/\/82\.112\.239\.211\/wp-content\/([^"'>\s]+)/gi, "/api/wp-media/$1");
}

async function main() {
  if (!fs.existsSync(file)) throw new Error(`Missing ${file}`);
  const raw = JSON.parse(fs.readFileSync(file, "utf8"));
  const posts = Array.isArray(raw?.posts) ? raw.posts : [];
  console.log(`Importing ${posts.length} posts from cache…`);
  let ok = 0;
  for (const post of posts) {
    const slug = String(post.slug || "").trim();
    if (!slug) continue;
    const data = {
      title: String(post.title || slug).slice(0, 200),
      slug,
      excerpt: String(post.excerpt || "").slice(0, 500),
      body: rewriteBody(post.body || ""),
      coverImageUrl: toProxy(post.coverImageUrl),
      coverAlt: String(post.coverAlt || post.title || "").slice(0, 160),
      category: String(post.category || "Imported").slice(0, 80),
      author: String(post.author || "SKYPC").slice(0, 80),
      tagsJson: JSON.stringify(Array.isArray(post.tags) ? post.tags : []),
      seoTitle: String(post.seoTitle || post.title || "").slice(0, 120),
      seoDescription: String(post.seoDescription || post.excerpt || "").slice(0, 200),
      publishedAt: post.publishedAt ? new Date(post.publishedAt) : new Date(),
      sortOrder: Number(post.sortOrder) || 0,
      status: "PUBLISHED"
    };
    await prisma.blogPost.upsert({
      where: { slug },
      create: data,
      update: {
        title: data.title,
        excerpt: data.excerpt,
        body: data.body,
        coverImageUrl: data.coverImageUrl,
        coverAlt: data.coverAlt,
        category: data.category,
        author: data.author,
        tagsJson: data.tagsJson,
        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,
        publishedAt: data.publishedAt,
        status: "PUBLISHED"
      }
    });
    ok += 1;
    console.log(`ok  ${slug}`);
  }
  console.log(`Done. Upserted ${ok} posts.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
