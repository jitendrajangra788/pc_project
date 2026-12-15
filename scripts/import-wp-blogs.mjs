/**
 * Import all published posts from the old Hostinger WordPress into BlogPost.
 *
 *   node scripts/import-wp-blogs.mjs
 *
 * Uses DATABASE_URL from .env (Neon / AWS Postgres).
 * Talks to WP over the old Hostinger IP with Host: skypc.in (DNS now points to AWS).
 */
import { PrismaClient } from "@prisma/client";

const WP_ORIGIN = process.env.WP_ORIGIN || "https://82.112.239.211";
const WP_HOST = process.env.WP_HOST || "skypc.in";
const PER_PAGE = 50;

const prisma = new PrismaClient();

function decodeEntities(text) {
  return String(text || "")
    .replace(/&#038;|&amp;/g, "&")
    .replace(/&#8217;|&rsquo;/g, "’")
    .replace(/&#8216;|&lsquo;/g, "‘")
    .replace(/&#8220;|&ldquo;/g, "“")
    .replace(/&#8221;|&rdquo;/g, "”")
    .replace(/&#8211;|&ndash;/g, "–")
    .replace(/&#8212;|&mdash;/g, "—")
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function stripHtml(html) {
  return decodeEntities(
    String(html || "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
  );
}

/** Neon/Prisma JSON transport breaks on odd backslash sequences in WP HTML. */
function sanitizeText(value) {
  return String(value || "")
    .replace(/\u0000/g, "")
    .replace(/\\/g, "/")
    .replace(/[\uD800-\uDFFF]/g, "");
}

function cleanSlug(slug) {
  return String(slug || "")
    .toLowerCase()
    .replace(/%[0-9a-f]{2}/gi, "")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 180) || `post-${Date.now()}`;
}

async function wpFetch(path) {
  const url = `${WP_ORIGIN}${path}`;
  const res = await fetch(url, {
    headers: {
      Host: WP_HOST,
      Accept: "application/json",
      "User-Agent": "SKYPC-WP-Import/1.0"
    },
    // Node fetch to IP with custom Host — rejectUnauthorized for self-signed Hostinger certs
    // undici/node may not allow Host override easily; use curl fallback via child if needed
  });
  if (!res.ok) {
    throw new Error(`WP ${res.status} ${path}`);
  }
  return res;
}

async function fetchAllPosts() {
  // Prefer native fetch; if Host header ignored, use curl.exe on Windows
  const { execFileSync } = await import("node:child_process");
  const posts = [];
  let page = 1;
  for (;;) {
    const apiPath = `/wp-json/wp/v2/posts?per_page=${PER_PAGE}&page=${page}&status=publish&_embed=1`;
    let raw;
    try {
      raw = execFileSync(
        "curl.exe",
        [
          "-skL",
          `${WP_ORIGIN}${apiPath}`,
          "-H",
          `Host: ${WP_HOST}`,
          "-H",
          "Accept: application/json",
          "--max-time",
          "60"
        ],
        { encoding: "utf8", maxBuffer: 20 * 1024 * 1024 }
      );
    } catch (err) {
      if (page > 1) break;
      throw err;
    }
    let batch;
    try {
      batch = JSON.parse(raw);
    } catch {
      throw new Error(`Invalid JSON page ${page}: ${String(raw).slice(0, 200)}`);
    }
    if (!Array.isArray(batch) || batch.length === 0) break;
    posts.push(...batch);
    if (batch.length < PER_PAGE) break;
    page += 1;
  }
  return posts;
}

function mediaUrl(post) {
  const embedded = post._embedded?.["wp:featuredmedia"]?.[0];
  const src =
    embedded?.source_url ||
    embedded?.media_details?.sizes?.large?.source_url ||
    embedded?.media_details?.sizes?.medium_large?.source_url ||
    null;
  if (!src) return null;
  // www now points at Next.js — Hostinger media stays on jeetu.skypc.in
  return String(src).replace(/^https?:\/\/(www\.)?skypc\.in(?=\/wp-content\/)/i, "https://jeetu.skypc.in");
}

function mapPost(post, index) {
  const title = sanitizeText(stripHtml(post.title?.rendered || post.title || "Untitled"));
  let slug = cleanSlug(post.slug);
  const body = sanitizeText(
    String(post.content?.rendered || "")
      .trim()
      .replace(/https?:\/\/(www\.)?skypc\.in(\/wp-content\/)/gi, "https://jeetu.skypc.in$2")
  );
  const excerpt = sanitizeText(stripHtml(post.excerpt?.rendered || "")).slice(0, 400);
  const coverImageUrl = mediaUrl(post);
  const publishedAt = post.date ? new Date(post.date) : new Date();
  return {
    title: title.slice(0, 200),
    slug,
    excerpt,
    body,
    coverImageUrl: coverImageUrl ? sanitizeText(coverImageUrl) : null,
    coverAlt: title.slice(0, 120),
    category: "Imported",
    author: "SKYPC",
    tagsJson: "[]",
    seoTitle: title.slice(0, 70),
    seoDescription: (excerpt || title).slice(0, 160),
    publishedAt,
    sortOrder: index,
    status: "PUBLISHED"
  };
}

async function main() {
  console.log(`Fetching WordPress posts from ${WP_ORIGIN} (Host: ${WP_HOST})…`);
  const posts = await fetchAllPosts();
  console.log(`Found ${posts.length} posts`);

  const usedSlugs = new Set();
  let ok = 0;
  let skipped = 0;

  for (let i = 0; i < posts.length; i++) {
    const mapped = mapPost(posts[i], i);
    let slug = mapped.slug;
    if (usedSlugs.has(slug)) {
      slug = `${slug}-${posts[i].id}`;
      mapped.slug = slug;
    }
    usedSlugs.add(slug);

    try {
      const existing = await prisma.blogPost.findUnique({ where: { slug } });
      if (existing) {
        await prisma.blogPost.update({
          where: { slug },
          data: {
            title: mapped.title,
            excerpt: mapped.excerpt,
            body: mapped.body,
            coverImageUrl: mapped.coverImageUrl || existing.coverImageUrl,
            coverAlt: mapped.coverAlt,
            seoTitle: mapped.seoTitle,
            seoDescription: mapped.seoDescription,
            publishedAt: mapped.publishedAt,
            status: "PUBLISHED",
            category: existing.category || "Imported"
          }
        });
        console.log(`update  ${slug}`);
      } else {
        await prisma.blogPost.create({ data: mapped });
        console.log(`create  ${slug}`);
      }
      ok += 1;
    } catch (err) {
      skipped += 1;
      console.warn(`FAIL    ${slug}: ${err.message || err}`);
    }
  }

  console.log(`\nDone. Imported/updated ${ok} posts (${skipped} skipped).`);
  console.log("Check https://www.skypc.in/blog");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
