/**
 * Full WordPress → SKYPC blog migration:
 * - Re-fetch all posts (title, excerpt, full HTML body)
 * - Download featured + in-content images to public/uploads/blog/<slug>/
 * - Rewrite URLs to local /uploads/... so blogs look like the old site
 *
 *   node scripts/migrate-wp-blogs-full.mjs
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, writeFile, access } from "node:fs/promises";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const WP_ORIGIN = process.env.WP_ORIGIN || "https://82.112.239.211";
const WP_HOST = process.env.WP_HOST || "skypc.in";
const MEDIA_FALLBACK = "https://jeetu.skypc.in";
const PER_PAGE = 50;
const OUT_ROOT = path.join(process.cwd(), "public", "uploads", "blog");

const prisma = new PrismaClient();

function decodeEntities(text) {
  return String(text || "")
    .replace(/&#(\d+);/g, (_, n) => {
      const code = Number(n);
      return Number.isFinite(code) ? String.fromCharCode(code) : "";
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => {
      const code = parseInt(h, 16);
      return Number.isFinite(code) ? String.fromCharCode(code) : "";
    })
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripHtml(html) {
  return decodeEntities(String(html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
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

function titleFromSlug(slug) {
  return String(slug || "")
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function curlJson(apiPath) {
  const raw = execFileSync(
    "curl.exe",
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

async function fetchAllPosts() {
  const posts = [];
  let page = 1;
  for (;;) {
    const batch = curlJson(
      `/wp-json/wp/v2/posts?per_page=${PER_PAGE}&page=${page}&status=publish&_embed=1`
    );
    if (!Array.isArray(batch) || !batch.length) break;
    posts.push(...batch);
    if (batch.length < PER_PAGE) break;
    page += 1;
  }
  return posts;
}

function featuredUrl(post) {
  const embedded = post._embedded?.["wp:featuredmedia"]?.[0];
  return (
    embedded?.source_url ||
    embedded?.media_details?.sizes?.large?.source_url ||
    embedded?.media_details?.sizes?.medium_large?.source_url ||
    null
  );
}

function extractImageUrls(html) {
  const urls = new Set();
  const re = /(?:src|href|content)=["'](https?:\/\/[^"']+?\.(?:png|jpe?g|gif|webp|svg)(?:\?[^"']*)?)["']/gi;
  let m;
  while ((m = re.exec(String(html || "")))) {
    urls.add(m[1]);
  }
  // also srcset entries
  const srcset = /srcset=["']([^"']+)["']/gi;
  while ((m = srcset.exec(String(html || "")))) {
    for (const part of m[1].split(",")) {
      const u = part.trim().split(/\s+/)[0];
      if (/^https?:\/\//i.test(u) && /\.(png|jpe?g|gif|webp)(\?|$)/i.test(u)) urls.add(u);
    }
  }
  return [...urls];
}

function toDownloadCandidates(url) {
  const u = String(url || "");
  const list = [u];
  if (/skypc\.in\/wp-content\//i.test(u)) {
    list.push(u.replace(/^https?:\/\/(www\.)?skypc\.in/i, MEDIA_FALLBACK));
    list.push(u.replace(/^https?:\/\/(www\.)?skypc\.in/i, WP_ORIGIN));
  }
  if (/jeetu\.skypc\.in\/wp-content\//i.test(u)) {
    list.push(u.replace(/^https?:\/\/jeetu\.skypc\.in/i, WP_ORIGIN));
  }
  return [...new Set(list)];
}

function extFromUrl(url, contentType) {
  const clean = String(url).split("?")[0];
  const m = clean.match(/\.(png|jpe?g|gif|webp|svg)$/i);
  if (m) return `.${m[1].toLowerCase().replace("jpeg", "jpg")}`;
  if (/png/i.test(contentType || "")) return ".png";
  if (/webp/i.test(contentType || "")) return ".webp";
  if (/gif/i.test(contentType || "")) return ".gif";
  return ".jpg";
}

async function downloadOne(url, destPath) {
  try {
    await access(destPath);
    return true;
  } catch {
    /* download */
  }

  for (const candidate of toDownloadCandidates(url)) {
    try {
      const args = ["-skL", candidate, "-o", destPath, "--max-time", "60", "-w", "%{http_code}|%{content_type}"];
      if (/82\.112\.239\.211/.test(candidate)) {
        args.splice(2, 0, "-H", `Host: ${WP_HOST}`);
      }
      const meta = execFileSync("curl.exe", args, { encoding: "utf8" }).trim();
      const [code, ctype] = meta.split("|");
      if (code === "200") {
        // rename if extension wrong? keep as given
        void ctype;
        return true;
      }
    } catch {
      /* try next */
    }
  }
  return false;
}

async function localizeImages(slug, coverUrl, bodyHtml) {
  const dir = path.join(OUT_ROOT, slug);
  await mkdir(dir, { recursive: true });

  const urlMap = new Map();
  const all = new Set(extractImageUrls(bodyHtml));
  if (coverUrl) all.add(coverUrl);

  let i = 0;
  for (const remote of all) {
    i += 1;
    const hash = createHash("md5").update(remote).digest("hex").slice(0, 10);
    const ext = extFromUrl(remote, "");
    const fileName = `${String(i).padStart(2, "0")}-${hash}${ext}`;
    const dest = path.join(dir, fileName);
    const ok = await downloadOne(remote, dest);
    if (ok) {
      urlMap.set(remote, `/uploads/blog/${slug}/${fileName}`);
      // also map host variants
      for (const c of toDownloadCandidates(remote)) {
        urlMap.set(c, `/uploads/blog/${slug}/${fileName}`);
      }
    }
  }

  let body = String(bodyHtml || "");
  for (const [remote, local] of urlMap) {
    body = body.split(remote).join(local);
  }
  // generic host rewrite leftover wp-content → try jeetu (if download failed)
  body = body
    .replace(/https?:\/\/(www\.)?skypc\.in(\/wp-content\/)/gi, `${MEDIA_FALLBACK}$2`)
    .replace(/https?:\/\/82\.112\.239\.211(\/wp-content\/)/gi, `${MEDIA_FALLBACK}$1`);

  let cover = coverUrl ? urlMap.get(coverUrl) || null : null;
  if (!cover && coverUrl) {
    for (const c of toDownloadCandidates(coverUrl)) {
      if (urlMap.has(c)) {
        cover = urlMap.get(c);
        break;
      }
    }
  }
  if (!cover) cover = "/images/laptop-repair.jpg";

  return { body: sanitizeText(body), coverImageUrl: cover, downloaded: urlMap.size };
}

async function main() {
  console.log("Fetching WordPress posts…");
  const posts = await fetchAllPosts();
  console.log(`Found ${posts.length}`);

  const used = new Set();
  let ok = 0;

  for (let index = 0; index < posts.length; index++) {
    const post = posts[index];
    let slug = cleanSlug(post.slug);
    if (used.has(slug)) slug = `${slug}-${post.id}`;
    used.add(slug);

    let title = sanitizeText(stripHtml(post.title?.rendered || post.title || ""));
    if (!title || title.length < 3 || /^[&|.\s]+$/.test(title)) title = titleFromSlug(slug);

    const excerpt = sanitizeText(stripHtml(post.excerpt?.rendered || "")).slice(0, 400);
    const rawBody = String(post.content?.rendered || "").trim();
    const coverRemote = featuredUrl(post);

    console.log(`\n[${index + 1}/${posts.length}] ${slug}`);
    const localized = await localizeImages(slug, coverRemote, rawBody);

    const data = {
      title: title.slice(0, 200),
      slug,
      excerpt,
      body: localized.body,
      coverImageUrl: localized.coverImageUrl,
      coverAlt: title.slice(0, 120),
      category: "Imported",
      author: "SKYPC",
      tagsJson: "[]",
      seoTitle: title.slice(0, 70),
      seoDescription: (excerpt || title).slice(0, 160),
      publishedAt: post.date ? new Date(post.date) : new Date(),
      sortOrder: index,
      status: "PUBLISHED"
    };

    const existing = await prisma.blogPost.findUnique({ where: { slug } });
    if (existing) {
      await prisma.blogPost.update({
        where: { slug },
        data: {
          title: data.title,
          excerpt: data.excerpt,
          body: data.body,
          coverImageUrl: data.coverImageUrl,
          coverAlt: data.coverAlt,
          seoTitle: data.seoTitle,
          seoDescription: data.seoDescription,
          publishedAt: data.publishedAt,
          status: "PUBLISHED",
          category: "Imported"
        }
      });
      console.log(`  updated · images ${localized.downloaded}`);
    } else {
      await prisma.blogPost.create({ data });
      console.log(`  created · images ${localized.downloaded}`);
    }
    ok += 1;
  }

  // marker so folder isn't empty for git
  await writeFile(path.join(OUT_ROOT, ".gitkeep"), "");
  console.log(`\nDone: ${ok} posts. Local images in public/uploads/blog/`);
  console.log("Deploy uploads to AWS + pm2 restart, then hard refresh /blog");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
