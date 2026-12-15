/**
 * Set blog covers + body images to /api/wp-media/... (Hostinger proxy).
 *
 *   node scripts/rewrite-blog-media-proxy.mjs
 */
import { execFileSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const WP_ORIGIN = "https://82.112.239.211";
const WP_HOST = "skypc.in";

function curlJson(apiPath) {
  const raw = execFileSync(
    "curl.exe",
    ["-skL", `${WP_ORIGIN}${apiPath}`, "-H", `Host: ${WP_HOST}`, "-H", "Accept: application/json", "--max-time", "90"],
    { encoding: "utf8", maxBuffer: 30 * 1024 * 1024 }
  );
  return JSON.parse(raw);
}

function cleanSlug(slug) {
  return String(slug || "")
    .toLowerCase()
    .replace(/%[0-9a-f]{2}/gi, "")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function wpContentToProxy(url) {
  if (!url) return null;
  const s = String(url);
  if (s.startsWith("/api/wp-media/")) return s;
  const m = s.match(/\/wp-content\/(.+)$/i);
  return m ? `/api/wp-media/${m[1]}` : null;
}

function featuredProxy(post) {
  const embedded = post._embedded?.["wp:featuredmedia"]?.[0];
  const src =
    embedded?.source_url ||
    embedded?.media_details?.sizes?.large?.source_url ||
    embedded?.media_details?.sizes?.medium_large?.source_url ||
    null;
  return wpContentToProxy(src) || "/images/laptop-repair.jpg";
}

function rewriteBody(html) {
  return String(html || "")
    .replace(/https?:\/\/(?:www\.|jeetu\.)?skypc\.in\/wp-content\/([^"'>\s]+)/gi, "/api/wp-media/$1")
    .replace(/https?:\/\/82\.112\.239\.211\/wp-content\/([^"'>\s]+)/gi, "/api/wp-media/$1")
    .replace(/\\/g, "/")
    .replace(/\u0000/g, "");
}

async function main() {
  const posts = [];
  let page = 1;
  for (;;) {
    const batch = curlJson(`/wp-json/wp/v2/posts?per_page=50&page=${page}&status=publish&_embed=1`);
    if (!Array.isArray(batch) || !batch.length) break;
    posts.push(...batch);
    if (batch.length < 50) break;
    page += 1;
  }

  let n = 0;
  for (const post of posts) {
    const slug = cleanSlug(post.slug);
    const body = rewriteBody(post.content?.rendered || "");
    if (!(body || "").trim()) continue;

    const cover = featuredProxy(post);
    const existing = await prisma.blogPost.findUnique({ where: { slug } });
    if (!existing) continue;

    await prisma.blogPost.update({
      where: { slug },
      data: { coverImageUrl: cover, body, status: "PUBLISHED" }
    });
    n += 1;
    console.log(`ok  ${slug}`);
  }
  console.log(`\nUpdated ${n} posts to /api/wp-media/…`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
