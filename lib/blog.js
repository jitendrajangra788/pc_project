import fs from "fs";
import path from "path";
import { prisma } from "./prisma";
import { blogSlugs, safeReadLegacy } from "./legacy";
import { bodyToHtml } from "./blog-body";

export { bodyToHtml } from "./blog-body";

const LEGACY_FILES = {
  "laptop-repair-jaipur": "blog/laptop-repair-jaipur.html",
  "cctv-installation-jaipur": "blog/cctv-installation-jaipur.html",
  "computer-amc-jaipur": "blog/computer-amc-jaipur.html",
  "slow-wifi-jaipur": "blog/slow-wifi-jaipur.html"
};

const LEGACY_META = {
  "laptop-repair-jaipur": {
    title: "Laptop screen or battery repair in Jaipur",
    excerpt: "How to tell a damaged panel from a weak battery, and what the home visit covers.",
    coverImageUrl: "/images/laptop-repair.jpg",
    coverAlt: "Technician repairing an open laptop battery on a wooden desk",
    category: "Laptop repair",
    publishedAt: "2026-11-12",
    frame: "frame-laptop"
  },
  "cctv-installation-jaipur": {
    title: "CCTV installation for a Jaipur home or shop",
    excerpt: "Where a camera helps, what to decide first, and how phone viewing is set up.",
    coverImageUrl: "/images/cctv-install.jpg",
    coverAlt: "White dome CCTV camera under a sandstone shop awning in Jaipur",
    category: "CCTV",
    publishedAt: "2026-11-04",
    frame: "frame-cctv"
  },
  "computer-amc-jaipur": {
    title: "Computer AMC for a small office in Jaipur",
    excerpt: "What a yearly computer AMC covers for a small office in Jaipur.",
    coverImageUrl: "/images/computer-amc.jpg",
    coverAlt: "Technician checking desktop computers in a small bright office",
    category: "AMC",
    publishedAt: "2026-10-18",
    frame: "frame-amc"
  },
  "slow-wifi-jaipur": {
    title: "Slow Wi-Fi at home in Jaipur",
    excerpt: "Router checks you can do yourself, and the point where a visit is the faster fix.",
    coverImageUrl: "/images/slow-wifi.jpg",
    coverAlt: "White Wi-Fi router on a wooden table in a bright living room",
    category: "Wi-Fi",
    publishedAt: "2026-10-02",
    frame: "frame-wifi"
  }
};

function decodeHtml(text) {
  return String(text || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"');
}

function extractLegacyBlogPayload(slug) {
  const file = LEGACY_FILES[slug];
  const meta = LEGACY_META[slug] || {};
  if (!file) return null;
  const fullPath = path.join(process.cwd(), file);
  if (!fs.existsSync(fullPath)) return null;
  const raw = fs.readFileSync(fullPath, "utf8");
  const title =
    decodeHtml((raw.match(/<article[\s\S]*?<h1>([\s\S]*?)<\/h1>/i) || [])[1] || "")
      .replace(/<[^>]+>/g, "")
      .trim() || meta.title || slug;
  const seoDescription = decodeHtml(
    (raw.match(/<meta name="description" content="([^"]*)"/i) || [])[1] || meta.excerpt || ""
  );
  const seoTitle = decodeHtml((raw.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || title)
    .replace(/\s*\|\s*SKYPC\s*$/i, "")
    .trim();
  const coverImageUrl =
    (raw.match(/<figure class="post-photo">[\s\S]*?<img[^>]+src="([^"]+)"/i) || [])[1] ||
    meta.coverImageUrl ||
    "";
  const coverAlt = decodeHtml(
    (raw.match(/<figure class="post-photo">[\s\S]*?<img[^>]+alt="([^"]*)"/i) || [])[1] ||
      meta.coverAlt ||
      ""
  );
  const publishedAt =
    (raw.match(/<time[^>]*datetime="([^"]+)"/i) || [])[1] || meta.publishedAt || null;
  let body = (raw.match(/<div class="post-wrap">([\s\S]*?)<\/div>\s*<\/article>/i) || [])[1] || "";
  body = body
    .replace(/<p class="crumbs">[\s\S]*?<\/p>/i, "")
    .replace(/<h1>[\s\S]*?<\/h1>/i, "")
    .replace(/<p class="meta">[\s\S]*?<\/p>/i, "")
    .replace(/<figure class="post-photo">[\s\S]*?<\/figure>/i, "")
    .replace(/<aside class="post-cta">[\s\S]*?<\/aside>/i, "")
    .replace(/<h2>Related guides<\/h2>\s*<div class="related">[\s\S]*?<\/div>/i, "")
    .replace(/href="([a-z0-9-]+)\.html"/gi, 'href="/blog/$1"')
    .trim();

  return {
    title,
    slug,
    excerpt: meta.excerpt || seoDescription.slice(0, 180),
    body,
    coverImageUrl,
    coverAlt,
    category: meta.category || "",
    author: "SKYPC technicians",
    seoTitle,
    seoDescription,
    publishedAt: publishedAt ? new Date(publishedAt) : new Date(),
    sortOrder: 0,
    status: "PUBLISHED"
  };
}

/** Import live/public legacy HTML guides into CMS once (never overwrite edited CMS rows). */
let legacyBlogImportDone = false;

async function listAllBlogPostsOrdered() {
  return prisma.blogPost.findMany({
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }, { sortOrder: "asc" }]
  });
}

/** Fast path for public pages — import missing legacy posts once per isolate, no list query. */
export async function ensureLegacyBlogPostsImported() {
  if (legacyBlogImportDone) return;
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) return;

    const needed = blogSlugs();
    if (!needed.length) {
      legacyBlogImportDone = true;
      return;
    }

    // Only first-time import when the blog table is empty on a fresh install.
    // Never recreate posts an admin already deleted.
    const totalPosts = await prisma.blogPost.count();
    if (totalPosts > 0) {
      legacyBlogImportDone = true;
      return;
    }
    const { shouldAutoSeedDemoRows } = await import("./demo-seed");
    if (!(await shouldAutoSeedDemoRows(prisma))) {
      legacyBlogImportDone = true;
      return;
    }

    const existing = await prisma.blogPost.findMany({
      where: { slug: { in: needed } },
      select: { slug: true }
    });
    const have = new Set(existing.map((row) => row.slug));
    if (have.size < needed.length) {
      for (const slug of needed) {
        if (have.has(slug)) continue;
        const payload = extractLegacyBlogPayload(slug);
        if (!payload?.body) continue;
        await prisma.blogPost.create({ data: payload });
        have.add(slug);
      }
    }
    legacyBlogImportDone = true;
  } catch (error) {
    console.error("legacy blog import failed", error);
  }
}

/** Admin/seed helper — ensure import, then return all posts. */
export async function ensureLegacyBlogPostsInDb() {
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) return [];
    await ensureLegacyBlogPostsImported();
    return listAllBlogPostsOrdered();
  } catch (error) {
    console.error("legacy blog list failed", error);
    return [];
  }
}

function frameClassFor(category, slug) {
  const key = String(category || slug || "").toLowerCase();
  if (key.includes("cctv")) return "frame-cctv";
  if (key.includes("amc") || key.includes("computer")) return "frame-amc";
  if (key.includes("wifi") || key.includes("wi-fi") || key.includes("router")) return "frame-wifi";
  if (key.includes("laptop")) return "frame-laptop";
  return "frame-laptop";
}

function parseTags(value) {
  if (Array.isArray(value)) {
    return value.map((tag) => String(tag || "").trim()).filter(Boolean);
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return [];
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map((tag) => String(tag || "").trim()).filter(Boolean);
      }
    } catch {
      /* comma list */
    }
    return trimmed
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
  }
  return [];
}

export function serializeBlogPost(row) {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt || "",
    body: row.body || "",
    coverImageUrl: row.coverImageUrl || "",
    coverAlt: row.coverAlt || "",
    category: row.category || "",
    author: row.author || "SKYPC technicians",
    tags: parseTags(row.tagsJson ?? row.tags),
    keywords: row.keywords || "",
    seoTitle: row.seoTitle || "",
    seoDescription: row.seoDescription || "",
    h1: row.h1 || "",
    h2: row.h2 || "",
    h3: row.h3 || "",
    canonicalUrl: row.canonicalUrl || "",
    noIndex: Boolean(row.noIndex),
    schemaJson: row.schemaJson || "",
    publishedAt: row.publishedAt ? new Date(row.publishedAt).toISOString() : null,
    sortOrder: row.sortOrder || 0,
    status: row.status,
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null,
    source: "cms"
  };
}

/** Public visibility: PUBLISHED and not scheduled for the future. */
export function publishedWhere(now = new Date()) {
  return {
    status: "PUBLISHED",
    OR: [{ publishedAt: null }, { publishedAt: { lte: now } }]
  };
}

export function isPubliclyVisiblePost(post, now = new Date()) {
  if (!post || String(post.status || "").toUpperCase() !== "PUBLISHED") return false;
  if (!post.publishedAt) return true;
  const at = new Date(post.publishedAt).getTime();
  return Number.isFinite(at) ? at <= now.getTime() : true;
}

/** File cache of old WordPress posts — used when Neon is down / empty. */
let wpBlogCache = null;

function toWpMediaProxy(url) {
  const s = String(url || "").trim();
  if (!s) return "";
  if (s.startsWith("/api/wp-media/")) return s;
  if (s.startsWith("/images/")) return s;
  const m = s.match(/\/wp-content\/(.+)$/i);
  return m ? `/api/wp-media/${m[1]}` : s;
}

function rewriteWpMediaInHtml(html) {
  return String(html || "")
    .replace(/https?:\/\/(?:www\.|jeetu\.)?skypc\.in\/wp-content\/([^"'>\s]+)/gi, "/api/wp-media/$1")
    .replace(/https?:\/\/82\.112\.239\.211\/wp-content\/([^"'>\s]+)/gi, "/api/wp-media/$1");
}

function loadWpBlogCache() {
  if (wpBlogCache) return wpBlogCache;
  try {
    const filePath = path.join(process.cwd(), "data", "wp-blog-posts.json");
    if (!fs.existsSync(filePath)) {
      wpBlogCache = [];
      return wpBlogCache;
    }
    const raw = JSON.parse(fs.readFileSync(filePath, "utf8"));
    const posts = Array.isArray(raw?.posts) ? raw.posts : Array.isArray(raw) ? raw : [];
    wpBlogCache = posts
      .filter((post) => post && post.slug && String(post.status || "PUBLISHED").toUpperCase() === "PUBLISHED")
      .map((post) => ({
        id: post.id || `wp-${post.slug}`,
        title: post.title || post.slug,
        slug: String(post.slug),
        excerpt: post.excerpt || "",
        body: rewriteWpMediaInHtml(post.body || ""),
        coverImageUrl: toWpMediaProxy(post.coverImageUrl) || "/images/laptop-repair.jpg",
        coverAlt: post.coverAlt || "",
        category: post.category || "Imported",
        author: post.author || "SKYPC",
        tags: Array.isArray(post.tags) ? post.tags : [],
        keywords: post.keywords || "",
        seoTitle: post.seoTitle || "",
        seoDescription: post.seoDescription || "",
        h1: post.h1 || "",
        h2: post.h2 || "",
        h3: post.h3 || "",
        canonicalUrl: post.canonicalUrl || "",
        noIndex: Boolean(post.noIndex),
        schemaJson: post.schemaJson || "",
        publishedAt: post.publishedAt || null,
        sortOrder: Number(post.sortOrder) || 0,
        status: "PUBLISHED",
        createdAt: post.createdAt || post.publishedAt || null,
        updatedAt: post.updatedAt || post.publishedAt || null,
        source: "wp-cache"
      }))
      .sort((a, b) => {
        const aPub = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
        const bPub = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
        return bPub - aPub;
      });
  } catch (error) {
    console.error("wp blog cache load failed", error);
    wpBlogCache = [];
  }
  return wpBlogCache;
}

function listWpCachedBlogPosts() {
  const now = Date.now();
  return loadWpBlogCache().filter((post) => {
    if (!post.publishedAt) return true;
    const at = new Date(post.publishedAt).getTime();
    return Number.isFinite(at) ? at <= now : true;
  });
}

export async function listPublishedBlogPosts() {
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (isCmsDatabaseReady() && getPrisma()) {
      const now = new Date();
      const rows = await prisma.blogPost.findMany({
        where: publishedWhere(now),
        orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }, { sortOrder: "asc" }]
      });
      if (rows.length) return rows.map(serializeBlogPost);
    }
  } catch (error) {
    console.error("published blog posts load failed", error);
  }
  return listWpCachedBlogPosts();
}

export async function getPublishedBlogPostBySlug(slug) {
  const clean = String(slug || "").trim();
  if (!clean) return null;
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (isCmsDatabaseReady() && getPrisma()) {
      const now = new Date();
      const row = await prisma.blogPost.findFirst({
        where: {
          slug: clean,
          ...publishedWhere(now)
        }
      });
      if (row) return serializeBlogPost(row);
    }
  } catch (error) {
    console.error("blog post load failed", error);
  }
  return listWpCachedBlogPosts().find((post) => post.slug === clean) || null;
}

export async function getBlogPostBySlugAnyStatus(slug) {
  const clean = String(slug || "").trim();
  if (!clean) return null;
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (isCmsDatabaseReady() && getPrisma()) {
      const row = await prisma.blogPost.findFirst({
        where: { slug: clean }
      });
      if (row) return serializeBlogPost(row);
    }
  } catch (error) {
    console.error("blog post (any status) load failed", error);
  }
  return loadWpBlogCache().find((post) => post.slug === clean) || null;
}

export function scoreRelatedPost(current, candidate) {
  if (!current || !candidate || current.slug === candidate.slug) return -1;
  let score = 0;
  const curCat = String(current.category || "").trim().toLowerCase();
  const candCat = String(candidate.category || "").trim().toLowerCase();
  if (curCat && candCat && curCat === candCat) score += 5;
  const curTags = new Set((current.tags || []).map((t) => String(t).toLowerCase()));
  for (const tag of candidate.tags || []) {
    if (curTags.has(String(tag).toLowerCase())) score += 3;
  }
  const curWords = new Set(
    String(current.title || "")
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 3)
  );
  for (const word of String(candidate.title || "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 3)) {
    if (curWords.has(word)) score += 1;
  }
  return score;
}

export async function listRelatedBlogPosts(post, limit = 3) {
  const all = await listPublishedBlogPosts();
  const scored = all
    .filter((item) => item.slug !== post?.slug)
    .map((item) => ({ item, score: scoreRelatedPost(post, item) }))
    .sort((a, b) => b.score - a.score || String(b.item.publishedAt || "").localeCompare(String(a.item.publishedAt || "")));
  const picked = [];
  for (const row of scored) {
    if (picked.length >= limit) break;
    picked.push(row.item);
  }
  return picked;
}

export async function publishDueScheduledPosts() {
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) return { published: 0, items: [] };
    const now = new Date();
    const due = await prisma.blogPost.findMany({
      where: {
        status: "SCHEDULED",
        publishedAt: { lte: now }
      }
    });
    const items = [];
    for (const row of due) {
      const updated = await prisma.blogPost.update({
        where: { id: row.id },
        data: { status: "PUBLISHED" }
      });
      items.push(serializeBlogPost(updated));
    }
    return { published: items.length, items };
  } catch (error) {
    console.error("scheduled blog publish failed", error);
    return { published: 0, items: [], error: error.message };
  }
}

export async function listPublicBlogCards() {
  const cms = await listPublishedBlogPosts();
  const cmsSlugs = new Set(cms.map((item) => item.slug));
  const legacyCards = blogSlugs()
    .filter((slug) => !cmsSlugs.has(slug))
    .map((slug) => {
      const meta = LEGACY_META[slug] || {};
      return {
        id: `legacy-${slug}`,
        title: meta.title || slug,
        slug,
        excerpt: meta.excerpt || "",
        coverImageUrl: meta.coverImageUrl || "/images/laptop-repair.jpg",
        coverAlt: meta.coverAlt || "",
        category: meta.category || "",
        publishedAt: meta.publishedAt ? new Date(meta.publishedAt).toISOString() : null,
        frame: meta.frame || frameClassFor(meta.category, slug),
        source: "legacy"
      };
    });

  return [
    ...cms.map((item) => ({
      ...item,
      frame: frameClassFor(item.category, item.slug)
    })),
    ...legacyCards
  ].sort((a, b) => {
    const aPub = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
    const bPub = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
    if (bPub !== aPub) return bPub - aPub;
    const aCreated = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const bCreated = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return bCreated - aCreated;
  });
}

/** Homepage guides strip — newest first, capped. */
export async function listHomepageBlogCards(limit = 4) {
  const cards = await listPublicBlogCards();
  return cards.slice(0, Math.max(1, Number(limit) || 4));
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(value) {
  return escapeHtml(value).replace(/'/g, "&#39;");
}

function formatDateLabel(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  } catch {
    return "";
  }
}

function formatDateAttr(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toISOString().slice(0, 10);
  } catch {
    return "";
  }
}

function renderBlogCard(post) {
  const href = `/blog/${escapeAttr(post.slug)}`;
  const frame = post.frame || frameClassFor(post.category, post.slug);
  const dateAttr = formatDateAttr(post.publishedAt);
  const dateLabel = formatDateLabel(post.publishedAt);
  const image = escapeAttr(post.coverImageUrl || "/images/laptop-repair.jpg");
  const alt = escapeAttr(post.coverAlt || post.title);
  return `<a class="blog-card" href="${href}">
            <span class="blog-card-media ${frame}">
              <img src="${image}" width="1200" height="675" alt="${alt}">
              ${dateAttr ? `<time datetime="${dateAttr}">${escapeHtml(dateLabel)}</time>` : ""}
            </span>
            <div class="blog-card-body">
              <h3>${escapeHtml(post.title)}</h3>
              <p>${escapeHtml(post.excerpt || "")}</p>
              <span class="linkish">Read the guide</span>
            </div>
          </a>`;
}

export function applyBlogListToHtml(html, posts) {
  if (!posts?.length) return html;
  const cards = posts.map(renderBlogCard).join("\n");
  const start = html.search(/<div class="blog-grid"[^>]*>/i);
  if (start < 0) return html;
  const openMatch = html.slice(start).match(/^<div class="blog-grid"[^>]*>/i);
  if (!openMatch) return html;

  // Nested .blog-card divs — do not stop at the first </div>.
  let i = start + openMatch[0].length;
  let depth = 1;
  while (i < html.length && depth > 0) {
    const nextOpen = html.indexOf("<div", i);
    const nextClose = html.indexOf("</div>", i);
    if (nextClose < 0) break;
    if (nextOpen >= 0 && nextOpen < nextClose) {
      depth += 1;
      i = nextOpen + 4;
      continue;
    }
    depth -= 1;
    i = nextClose + 6;
    if (depth === 0) {
      return `${html.slice(0, start)}<div class="blog-grid">\n${cards}\n        </div>${html.slice(i)}`;
    }
  }
  return html;
}

function estimateReadMinutes(body) {
  const text = String(body || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const words = text ? text.split(" ").length : 0;
  return Math.max(3, Math.round(words / 180));
}

function renderRelatedCards(related = []) {
  if (!related.length) return "";
  const cards = related
    .map((item) => {
      const href = `/blog/${escapeAttr(item.slug)}`;
      const img = escapeAttr(item.coverImageUrl || "/images/laptop-repair.jpg");
      return `<a class="post-related-card" href="${href}">
          <span class="post-related-media">
            <img src="${img}" width="640" height="400" alt="${escapeAttr(item.coverAlt || item.title)}" loading="lazy">
          </span>
          <span class="post-related-body">
            <strong>${escapeHtml(item.title)}</strong>
            <em>${escapeHtml(item.category || "Guide")}</em>
          </span>
        </a>`;
    })
    .join("\n");
  return `<section class="post-related" aria-labelledby="relatedTitle">
        <div class="post-related-head">
          <p class="post-kicker">Keep reading</p>
          <h2 id="relatedTitle">Related Jaipur guides</h2>
        </div>
        <div class="post-related-grid">${cards}</div>
      </section>`;
}

/** WordPress import cut seoTitle at 70 chars mid-word; fall back to the full title. */
export function resolveBlogSeoTitle(post) {
  const seo = String(post?.seoTitle || "").trim();
  const title = String(post?.title || "").trim();
  if (!seo) return title;
  if (title && seo.length < title.length && title.startsWith(seo)) return title;
  return seo;
}

/** The page header owns the only <h1>; imported bodies must not add more. */
function cleanImportedBody(html) {
  return String(html || "")
    .replace(/<h1\b([^>]*)>/gi, "<h2$1>")
    .replace(/<\/h1>/gi, "</h2>")
    .replace(/\s*<a\b[^>]*href="[^"]*utm_source=chatgpt\.com[^"]*"[^>]*>[\s\S]*?<\/a>/gi, "");
}

function cleanExcerpt(text) {
  return String(text || "")
    .replace(/\s*(?:\[?(?:…|\.\.\.)\]?)?\s*Read more\s*$/i, "…")
    .trim();
}

const SITE = "https://www.skypc.in";

/** One ranking URL per service — every guide links here so equity concentrates. */
const PRIMARY_SERVICE_LINKS = [
  { match: /macbook|imac|apple/, label: "MacBook repair in Jaipur", href: "/blog/macbook-repair-in-jaipur" },
  { match: /custom-pc|gaming pc|workstation/, label: "Custom PC build in Jaipur", href: "/blog/custom-pc-build-gaming-workstation-jaipur" },
  { match: /laptop/, label: "Laptop repair in Jaipur", href: "/blog/laptop-repair-in-jaipur-2" },
  { match: /computer|desktop|pc\b/, label: "Computer repair in Jaipur", href: "/blog/computer-repair-jaipur" },
  {
    match: /cctv|camera/,
    label: "CCTV camera installation in Jaipur",
    href: "/blog/cctv-service-in-jaipur-installation-repair-maintenance-by-skypc"
  },
  { match: /printer/, label: "Printer repair in Jaipur", href: "/blog/printer-repair-in-jaipur" },
  { match: /wifi|wi-fi|network|router/, label: "Wi-Fi & networking in Jaipur", href: "/blog/networking-services-jaipur" },
  {
    match: /amc/,
    label: "Computer AMC in Jaipur",
    href: "/blog/computer-amc-services-in-jaipur-why-skypc-is-the-trusted-choice-for-businesses"
  }
];

const AREA_LINKS = [
  { label: "Malviya Nagar", href: "/blog/laptop-computer-repair-malviya-nagar-jaipur" },
  { label: "Vaishali Nagar", href: "/blog/laptop-computer-repair-vaishali-nagar-jaipur" },
  { label: "Mansarovar", href: "/blog/laptop-computer-repair-mansarovar-jaipur" },
  { label: "C-Scheme", href: "/blog/laptop-computer-repair-c-scheme-jaipur" },
  { label: "Jagatpura", href: "/blog/laptop-computer-repair-jagatpura-jaipur" },
  { label: "Tonk Road", href: "/blog/laptop-computer-repair-tonk-road-jaipur" },
  { label: "Durgapura", href: "/blog/doorstep-laptop-repair-durgapura-jaipur" },
  { label: "Sitapura", href: "/blog/it-amc-cctv-services-sitapura-jaipur" },
  { label: "All Jaipur areas", href: "/blog/doorstep-it-laptop-cctv-repair-all-jaipur-locations" }
];

function renderServiceLinks(post) {
  const self = `/blog/${post.slug}`;
  const topic = `${post.slug || ""} ${post.title || ""} ${post.category || ""}`.toLowerCase();
  const primary = PRIMARY_SERVICE_LINKS.find((item) => item.match.test(topic));
  const services = PRIMARY_SERVICE_LINKS.filter((item) => item.href !== self);
  const areas = AREA_LINKS.filter((item) => item.href !== self);
  const chip = (item) => `<li><a href="${escapeAttr(item.href)}">${escapeHtml(item.label)}</a></li>`;
  const lead =
    primary && primary.href !== self
      ? `<p>Need this fixed? See our main guide to <a href="${escapeAttr(primary.href)}"><strong>${escapeHtml(
          primary.label.toLowerCase()
        )}</strong></a> — doorstep visit, diagnosis first, pay after the job.</p>`
      : "";
  return `<section class="post-related" aria-labelledby="servicesTitle">
        <div class="post-related-head">
          <p class="post-kicker">SKYPC Jaipur</p>
          <h2 id="servicesTitle">Doorstep services across Jaipur</h2>
        </div>
        ${lead}
        <ul class="post-tags">${services.map(chip).join("")}</ul>
        <p class="post-kicker">Areas we cover</p>
        <ul class="post-tags">${areas.map((item) => chip({ ...item, label: `Repair in ${item.label}` })).join("")}</ul>
      </section>`;
}

function stripTags(html) {
  return String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#8217;|&rsquo;/g, "’")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

/** Question headings followed by an answer paragraph become FAQPage rich results. */
function extractFaq(html) {
  const out = [];
  const re = /<h[2-4]\b[^>]*>([\s\S]*?)<\/h[2-4]>\s*<p\b[^>]*>([\s\S]*?)<\/p>/gi;
  let m;
  while ((m = re.exec(html)) && out.length < 10) {
    const q = stripTags(m[1]);
    const a = stripTags(m[2]);
    if (q.endsWith("?") && q.length <= 160 && a.length >= 20) {
      out.push({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } });
    }
  }
  return out;
}

const LOCAL_BUSINESS = {
  "@type": "LocalBusiness",
  "@id": `${SITE}/#business`,
  name: "SKYPC",
  telephone: "+919024683436",
  url: `${SITE}/`,
  image: `${SITE}/images/logo.png?v=4`,
  priceRange: "₹₹",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Durgapura",
    addressLocality: "Jaipur",
    addressRegion: "Rajasthan",
    postalCode: "302018",
    addressCountry: "IN"
  },
  geo: { "@type": "GeoCoordinates", latitude: 26.8515, longitude: 75.7885 },
  areaServed: { "@type": "City", name: "Jaipur" }
};

function renderArticle(post, related = []) {
  const crumb = escapeHtml(post.category || "Guide");
  const dateAttr = formatDateAttr(post.publishedAt);
  const dateLabel = formatDateLabel(post.publishedAt);
  const author = escapeHtml(post.author || "SKYPC technicians");
  const minutes = estimateReadMinutes(post.body);
  const cover = post.coverImageUrl || "/images/laptop-repair.jpg";
  const excerpt = cleanExcerpt(post.excerpt);
  let body = cleanImportedBody(bodyToHtml(post.body));
  if (post.h2) {
    body = body.replace(/<h2\b([^>]*)>[\s\S]*?<\/h2>/i, `<h2$1>${escapeHtml(post.h2)}</h2>`);
  }
  if (post.h3) {
    body = body.replace(/<h3\b([^>]*)>[\s\S]*?<\/h3>/i, `<h3$1>${escapeHtml(post.h3)}</h3>`);
  }
  const relatedHtml = renderRelatedCards(related);
  const topic = `${post.category || ""} ${post.slug || ""} ${post.title || ""}`.toLowerCase();
  const ctaTitle = topic.includes("laptop")
    ? "Book laptop repair in Jaipur"
    : topic.includes("cctv")
      ? "Book CCTV help in Jaipur"
      : topic.includes("wifi") || topic.includes("wi-fi")
        ? "Fix slow Wi-Fi in Jaipur"
        : topic.includes("amc")
          ? "Ask about computer AMC"
          : "Need this fixed in Jaipur?";
  const ctaLead = topic.includes("laptop")
    ? "Share the model and whether it is the screen, battery, or both. A technician visits your location. You pay after the job."
    : "Share a quick photo or note of the issue. A SKYPC technician visits your location. You pay after the job.";

  return `<article class="post post-modern">
      <header class="post-top">
        <figure class="post-photo post-photo-hero">
          <img src="${escapeAttr(cover)}" width="1400" height="788" alt="${escapeAttr(post.coverAlt || post.title)}">
        </figure>
        <div class="post-wrap">
          <p class="crumbs"><a href="/">Home</a> <span aria-hidden="true">/</span> <a href="/blog">Blog</a> <span aria-hidden="true">/</span> <span>${crumb}</span></p>
          <p class="post-kicker">${crumb}</p>
          <h1>${escapeHtml(post.h1 || post.title)}</h1>
          ${excerpt ? `<p class="post-deck">${escapeHtml(excerpt)}</p>` : ""}
          <div class="post-meta-bar">
            ${dateAttr ? `<span><time datetime="${dateAttr}">${escapeHtml(dateLabel)}</time></span>` : ""}
            <span>${author}</span>
            <span>${minutes} min read</span>
          </div>
          ${
            Array.isArray(post.tags) && post.tags.length
              ? `<ul class="post-tags">${post.tags
                  .map((tag) => `<li>${escapeHtml(tag)}</li>`)
                  .join("")}</ul>`
              : ""
          }
        </div>
      </header>
      <div class="post-wrap post-prose">
        ${body}
        <aside class="post-cta">
          <div class="post-cta-copy">
            <p class="post-kicker light">Doorstep help</p>
            <h2>${escapeHtml(ctaTitle)}</h2>
            <p>${escapeHtml(ctaLead)}</p>
          </div>
          <div class="row">
            <a class="btn btn-white" href="/book">Book a visit</a>
            <a class="btn btn-green" href="https://wa.me/919024683436" target="_blank" rel="noopener">WhatsApp</a>
          </div>
        </aside>
        ${renderServiceLinks(post)}
        ${relatedHtml}
        <p class="post-back"><a href="/blog">← All guides</a></p>
      </div>
    </article>`;
}

export function buildBlogPostHtml(post, related = []) {
  const template = safeReadLegacy("blog/laptop-repair-jaipur.html");
  if (!template?.html) return null;

  const title = resolveBlogSeoTitle(post);
  const description = post.seoDescription || post.excerpt || post.title;
  const image = post.coverImageUrl || "/images/laptop-repair.jpg";
  const absoluteImage = image.startsWith("http")
    ? image
    : `${SITE}${image.startsWith("/") ? "" : "/"}${image}`;
  const pageUrl = `${SITE}/blog/${post.slug}`;
  const dateAttr = formatDateAttr(post.publishedAt) || formatDateAttr(new Date().toISOString());
  const article = renderArticle(post, related);
  let schemaPayload = null;
  try {
    const custom = String(post.schemaJson || "").trim();
    if (custom) {
      const parsed = JSON.parse(custom);
      if (parsed && typeof parsed === "object") {
        const { _skypc, ...rest } = parsed;
        schemaPayload = Object.keys(rest).length ? rest : null;
      }
    }
  } catch {
    schemaPayload = null;
  }
  if (!schemaPayload) {
    const faq = extractFaq(bodyToHtml(post.body));
    schemaPayload = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "BlogPosting",
          headline: post.h1 || post.title,
          datePublished: dateAttr,
          dateModified: formatDateAttr(post.updatedAt) || dateAttr,
          author: { "@type": "Organization", name: "SKYPC" },
          publisher: { "@id": `${SITE}/#business` },
          about: { "@id": `${SITE}/#business` },
          description,
          image: absoluteImage,
          mainEntityOfPage: pageUrl
        },
        LOCAL_BUSINESS,
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
            { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE}/blog` },
            { "@type": "ListItem", position: 3, name: post.h1 || post.title, item: pageUrl }
          ]
        },
        ...(faq.length ? [{ "@type": "FAQPage", mainEntity: faq }] : [])
      ]
    };
  }
  const jsonLd = `<script type="application/ld+json">${JSON.stringify(schemaPayload).replace(/</g, "\\u003c")}</script>`;

  // Legacy HTML is body-only (json-ld + body). Swap schema + article content.
  let html = template.html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/i,
    jsonLd
  );
  if (!/<script type="application\/ld\+json">/i.test(html)) {
    html = jsonLd + html;
  }
  if (/<article class="post">[\s\S]*?<\/article>/i.test(html)) {
    html = html.replace(/<article class="post">[\s\S]*?<\/article>/i, article);
  } else if (/<main\b[^>]*>/i.test(html)) {
    html = html.replace(/<main\b[^>]*>[\s\S]*?<\/main>/i, `<main id="main">\n    ${article}\n  </main>`);
  } else {
    html = `${jsonLd}\n<main id="main">${article}</main>`;
  }

  return {
    title: `${title} | SKYPC`,
    description,
    html,
    image
  };
}
