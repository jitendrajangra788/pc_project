/**
 * Point imported blog cover + body images at jeetu.skypc.in (Hostinger)
 * so live www works before /uploads are pulled onto AWS.
 *
 *   node scripts/point-blog-images-to-hostinger.mjs
 */
import { execFileSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";

const WP_ORIGIN = "https://82.112.239.211";
const WP_HOST = "skypc.in";
const MEDIA = "https://jeetu.skypc.in";
const prisma = new PrismaClient();

function curlJson(apiPath) {
  const raw = execFileSync(
    "curl.exe",
    ["-skL", `${WP_ORIGIN}${apiPath}`, "-H", `Host: ${WP_HOST}`, "-H", "Accept: application/json", "--max-time", "90"],
    { encoding: "utf8", maxBuffer: 30 * 1024 * 1024 }
  );
  return JSON.parse(raw);
}

function featuredUrl(post) {
  const embedded = post._embedded?.["wp:featuredmedia"]?.[0];
  const src =
    embedded?.source_url ||
    embedded?.media_details?.sizes?.large?.source_url ||
    embedded?.media_details?.sizes?.medium_large?.source_url ||
    null;
  if (!src) return null;
  return String(src).replace(/^https?:\/\/(www\.)?skypc\.in(?=\/wp-content\/)/i, MEDIA);
}

function rewriteBody(html) {
  return String(html || "")
    .replace(/https?:\/\/(www\.)?skypc\.in(\/wp-content\/)/gi, `${MEDIA}$2`)
    .replace(/https?:\/\/82\.112\.239\.211(\/wp-content\/)/gi, `${MEDIA}$1`)
    .replace(/\\/g, "/")
    .replace(/\u0000/g, "");
}

function cleanSlug(slug) {
  return String(slug || "")
    .toLowerCase()
    .replace(/%[0-9a-f]{2}/gi, "")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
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
  console.log(`WP posts: ${posts.length}`);

  let updated = 0;
  for (const post of posts) {
    const slug = cleanSlug(post.slug);
    const existing = await prisma.blogPost.findUnique({ where: { slug } });
    if (!existing) {
      // try slug-id variant
      const alt = await prisma.blogPost.findFirst({
        where: { slug: { startsWith: slug } }
      });
      if (!alt) continue;
      const cover = featuredUrl(post) || alt.coverImageUrl;
      const body = rewriteBody(post.content?.rendered || alt.body);
      if (!(body || "").trim()) continue;
      await prisma.blogPost.update({
        where: { id: alt.id },
        data: { coverImageUrl: cover, body, status: "PUBLISHED" }
      });
      updated += 1;
      console.log(`ok  ${alt.slug}`);
      continue;
    }

    const body = rewriteBody(post.content?.rendered || "");
    if (!(body || "").trim()) {
      console.log(`skip empty ${slug}`);
      continue;
    }
    const cover = featuredUrl(post) || "/images/laptop-repair.jpg";
    await prisma.blogPost.update({
      where: { slug },
      data: { coverImageUrl: cover, body, status: "PUBLISHED" }
    });
    updated += 1;
    console.log(`ok  ${slug}`);
  }

  console.log(`\nUpdated ${updated}. Restart PM2 on AWS for blog cache.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
