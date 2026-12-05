import fs from "fs";
import path from "path";
import { prisma } from "./prisma";
import { blogSlugs, safeReadLegacy } from "./legacy";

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
    orderBy: [{ publishedAt: "desc" }, { sortOrder: "asc" }, { title: "asc" }]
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

export async function listPublishedBlogPosts() {
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) return [];
    const rows = await prisma.blogPost.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ publishedAt: "desc" }, { sortOrder: "asc" }, { title: "asc" }]
    });
    return rows.map(serializeBlogPost);
  } catch (error) {
    console.error("published blog posts load failed", error);
    return [];
  }
}

export async function getPublishedBlogPostBySlug(slug) {
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) return null;
    const row = await prisma.blogPost.findFirst({
      where: { slug: String(slug || "").trim(), status: "PUBLISHED" }
    });
    return row ? serializeBlogPost(row) : null;
  } catch (error) {
    console.error("blog post load failed", error);
    return null;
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
    const aTime = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
    const bTime = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
    return bTime - aTime;
  });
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

function youtubeEmbedUrl(url) {
  const value = String(url || "").trim();
  if (!value) return "";
  try {
    const parsed = new URL(value);
    const host = parsed.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      return id ? `https://www.youtube.com/embed/${id}` : "";
    }
    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      if (parsed.pathname.startsWith("/embed/")) return `https://www.youtube.com${parsed.pathname}`;
      const id = parsed.searchParams.get("v");
      if (id) return `https://www.youtube.com/embed/${id}`;
      const parts = parsed.pathname.split("/").filter(Boolean);
      if (parts[0] === "shorts" && parts[1]) return `https://www.youtube.com/embed/${parts[1]}`;
    }
  } catch {
    return "";
  }
  return "";
}

function vimeoEmbedUrl(url) {
  const value = String(url || "").trim();
  const match = value.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  return match ? `https://player.vimeo.com/video/${match[1]}` : "";
}

function renderInlineImage(src, alt = "") {
  const url = String(src || "").trim();
  if (!url) return "";
  const caption = String(alt || "").trim();
  return `<figure class="post-inline-media">
  <img src="${escapeAttr(url)}" alt="${escapeAttr(caption || "Blog image")}" loading="lazy">
  ${caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ""}
</figure>`;
}

function renderInlineVideo(src, caption = "") {
  const url = String(src || "").trim();
  if (!url) return "";
  const embed = youtubeEmbedUrl(url) || vimeoEmbedUrl(url);
  const label = String(caption || "").trim();
  if (embed) {
    return `<figure class="post-inline-media post-inline-video">
  <div class="post-video-frame">
    <iframe src="${escapeAttr(embed)}" title="${escapeAttr(label || "Video")}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy"></iframe>
  </div>
  ${label ? `<figcaption>${escapeHtml(label)}</figcaption>` : ""}
</figure>`;
  }
  const isFile = /\.(mp4|webm|ogg)(\?|$)/i.test(url);
  if (isFile) {
    return `<figure class="post-inline-media post-inline-video">
  <video controls preload="metadata" playsinline src="${escapeAttr(url)}"></video>
  ${label ? `<figcaption>${escapeHtml(label)}</figcaption>` : ""}
</figure>`;
  }
  return `<p><a href="${escapeAttr(url)}" target="_blank" rel="noopener">${escapeHtml(label || url)}</a></p>`;
}

function convertMediaBlock(block) {
  const trimmed = String(block || "").trim();
  if (!trimmed) return "";

  const videoMatch = trimmed.match(/^!video\[([^\]]*)\]\(([^)\s]+)\)\s*$/i);
  if (videoMatch) return renderInlineVideo(videoMatch[2], videoMatch[1]);

  const imageMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)\)\s*$/);
  if (imageMatch) return renderInlineImage(imageMatch[2], imageMatch[1]);

  if (/^https?:\/\/(www\.)?(youtube\.com|youtu\.be|vimeo\.com)\S*$/i.test(trimmed)) {
    return renderInlineVideo(trimmed, "");
  }

  return null;
}

/** Plain text / light markdown → HTML. Mid-body image/video lines + raw HTML supported. */
export function bodyToHtml(body) {
  const raw = String(body || "").trim();
  if (!raw) return "";

  // Fully authored HTML (legacy posts) — keep as-is.
  if (/<(article|section|div|p|h[1-6]|ul|ol|figure)\b/i.test(raw) && !/^!\[|^!video\[/m.test(raw)) {
    return raw;
  }

  return raw
    .split(/\n{2,}/)
    .map((block) => {
      const media = convertMediaBlock(block);
      if (media) return media;

      const trimmed = block.trim();
      if (/^<(figure|div|p|h[1-6]|ul|ol|iframe|video)\b/i.test(trimmed)) return trimmed;

      const lines = block
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
      if (!lines.length) return "";

      if (lines.every((line) => /^[-*•]\s+/.test(line))) {
        return `<ul>${lines
          .map((line) => `<li>${escapeHtml(line.replace(/^[-*•]\s+/, ""))}</li>`)
          .join("")}</ul>`;
      }

      if (/^###\s+/.test(lines[0])) {
        const heading = escapeHtml(lines[0].replace(/^###\s+/, ""));
        const rest = lines.slice(1);
        return `<h3>${heading}</h3>${rest.length ? `<p>${escapeHtml(rest.join(" "))}</p>` : ""}`;
      }

      if (/^##\s+/.test(lines[0])) {
        const heading = escapeHtml(lines[0].replace(/^##\s+/, ""));
        const rest = lines.slice(1);
        return `<h2>${heading}</h2>${
          rest.length ? `<p>${escapeHtml(rest.join(" "))}</p>` : ""
        }`;
      }

      return `<p>${escapeHtml(lines.join(" "))}</p>`;
    })
    .filter(Boolean)
    .join("\n");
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
  return html.replace(/(<div class="blog-grid">)([\s\S]*?)(<\/div>)/i, `$1\n${cards}\n        $3`);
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
            <img src="${img}" width="640" height="400" alt="" loading="lazy">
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

function renderArticle(post, related = []) {
  const crumb = escapeHtml(post.category || "Guide");
  const dateAttr = formatDateAttr(post.publishedAt);
  const dateLabel = formatDateLabel(post.publishedAt);
  const author = escapeHtml(post.author || "SKYPC technicians");
  const minutes = estimateReadMinutes(post.body);
  const cover = post.coverImageUrl || "/images/laptop-repair.jpg";
  let body = bodyToHtml(post.body);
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
        <div class="post-wrap">
          <p class="crumbs"><a href="/">Home</a> <span aria-hidden="true">/</span> <a href="/blog">Blog</a> <span aria-hidden="true">/</span> <span>${crumb}</span></p>
          <p class="post-kicker">${crumb}</p>
          <h1>${escapeHtml(post.h1 || post.title)}</h1>
          ${post.excerpt ? `<p class="post-deck">${escapeHtml(post.excerpt)}</p>` : ""}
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
        <figure class="post-photo post-photo-hero">
          <img src="${escapeAttr(cover)}" width="1400" height="788" alt="${escapeAttr(post.coverAlt || post.title)}">
        </figure>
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
        ${relatedHtml}
        <p class="post-back"><a href="/blog">← All guides</a></p>
      </div>
    </article>`;
}

export function buildBlogPostHtml(post, related = []) {
  const template = safeReadLegacy("blog/laptop-repair-jaipur.html");
  if (!template?.html) return null;

  const title = post.seoTitle || post.title;
  const description = post.seoDescription || post.excerpt || post.title;
  const image = post.coverImageUrl || "/images/laptop-repair.jpg";
  const absoluteImage = image.startsWith("http")
    ? image
    : `https://skypc.in${image.startsWith("/") ? "" : "/"}${image}`;
  const dateAttr = formatDateAttr(post.publishedAt) || formatDateAttr(new Date().toISOString());
  const article = renderArticle(post, related);
  let schemaPayload = null;
  try {
    const custom = String(post.schemaJson || "").trim();
    if (custom) schemaPayload = JSON.parse(custom);
  } catch {
    schemaPayload = null;
  }
  if (!schemaPayload) {
    schemaPayload = {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.h1 || post.title,
      datePublished: dateAttr,
      dateModified: formatDateAttr(post.updatedAt) || dateAttr,
      author: { "@type": "Organization", name: "SKYPC" },
      publisher: {
        "@type": "Organization",
        name: "SKYPC",
        logo: { "@type": "ImageObject", url: "https://skypc.in/images/logo.png?v=4" }
      },
      description,
      image: absoluteImage,
      mainEntityOfPage: `https://skypc.in/blog/${post.slug}`
    };
  }
  const jsonLd = `<script type="application/ld+json">${JSON.stringify(schemaPayload)}</script>`;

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
