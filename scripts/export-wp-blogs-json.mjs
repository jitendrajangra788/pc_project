/**
 * Export published WordPress posts to data/wp-blog-posts.json
 * (used as Neon-down fallback on live).
 *
 *   node scripts/export-wp-blogs-json.mjs
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const WP_ORIGIN = process.env.WP_ORIGIN || "https://82.112.239.211";
const WP_HOST = process.env.WP_HOST || "skypc.in";
const PER_PAGE = 50;
const OUT = path.join(process.cwd(), "data", "wp-blog-posts.json");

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

function sanitizeText(value) {
  return String(value || "")
    .replace(/\u0000/g, "")
    .replace(/\\/g, "/")
    .replace(/[\uD800-\uDFFF]/g, "");
}

function cleanSlug(slug) {
  return (
    String(slug || "")
      .toLowerCase()
      .replace(/%[0-9a-f]{2}/gi, "")
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 180) || `post-${Date.now()}`
  );
}

function curlJson(apiPath) {
  const curl = process.platform === "win32" ? "curl.exe" : "curl";
  const raw = execFileSync(
    curl,
    [
      "-skL",
      `${WP_ORIGIN}${apiPath}`,
      "-H",
      `Host: ${WP_HOST}`,
      "-H",
      "Accept: application/json",
      "--max-time",
      "90"
    ],
    { encoding: "utf8", maxBuffer: 30 * 1024 * 1024 }
  );
  return JSON.parse(raw);
}

function mediaUrl(post) {
  const embedded = post._embedded?.["wp:featuredmedia"]?.[0];
  const src =
    embedded?.source_url ||
    embedded?.media_details?.sizes?.large?.source_url ||
    embedded?.media_details?.sizes?.medium_large?.source_url ||
    null;
  if (!src) return null;
  return String(src).replace(/^https?:\/\/(www\.)?skypc\.in(?=\/wp-content\/)/i, "https://jeetu.skypc.in");
}

function mapPost(post, index) {
  const title = sanitizeText(stripHtml(post.title?.rendered || post.title || "Untitled"));
  const slug = cleanSlug(post.slug);
  const body = sanitizeText(
    String(post.content?.rendered || "")
      .trim()
      .replace(/https?:\/\/(www\.)?skypc\.in(\/wp-content\/)/gi, "https://jeetu.skypc.in$2")
  );
  const excerpt = sanitizeText(stripHtml(post.excerpt?.rendered || "")).slice(0, 400);
  const coverImageUrl = mediaUrl(post);
  const publishedAt = post.date ? new Date(post.date).toISOString() : new Date().toISOString();
  return {
    id: `wp-${post.id}`,
    title: title.slice(0, 200),
    slug,
    excerpt,
    body,
    coverImageUrl: coverImageUrl ? sanitizeText(coverImageUrl) : "",
    coverAlt: title.slice(0, 120),
    category: "Imported",
    author: "SKYPC",
    tags: [],
    keywords: "",
    seoTitle: title.slice(0, 70),
    seoDescription: (excerpt || title).slice(0, 160),
    h1: "",
    h2: "",
    h3: "",
    canonicalUrl: "",
    noIndex: false,
    schemaJson: "",
    publishedAt,
    sortOrder: index,
    status: "PUBLISHED",
    createdAt: publishedAt,
    updatedAt: publishedAt,
    source: "wp-cache"
  };
}

async function main() {
  console.log(`Fetching WordPress posts from ${WP_ORIGIN} (Host: ${WP_HOST})…`);
  const posts = [];
  let page = 1;
  for (;;) {
    const apiPath = `/wp-json/wp/v2/posts?per_page=${PER_PAGE}&page=${page}&status=publish&_embed=1`;
    let batch;
    try {
      batch = curlJson(apiPath);
    } catch (error) {
      if (page > 1) break;
      throw error;
    }
    if (!Array.isArray(batch) || !batch.length) break;
    posts.push(...batch);
    console.log(`page ${page}: +${batch.length} (total ${posts.length})`);
    if (batch.length < PER_PAGE) break;
    page += 1;
  }

  const used = new Set();
  const mapped = [];
  for (let i = 0; i < posts.length; i++) {
    const item = mapPost(posts[i], i);
    if (used.has(item.slug)) item.slug = `${item.slug}-${posts[i].id}`;
    used.add(item.slug);
    mapped.push(item);
  }

  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(
    OUT,
    JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        source: `${WP_ORIGIN} Host:${WP_HOST}`,
        count: mapped.length,
        posts: mapped
      },
      null,
      2
    ),
    "utf8"
  );
  console.log(`Wrote ${mapped.length} posts → ${OUT}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
