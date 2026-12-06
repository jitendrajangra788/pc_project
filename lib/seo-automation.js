import { prisma } from "./prisma";
import { SITE_URL } from "./site";

export const DEFAULT_ROBOTS_TXT = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin/
Disallow: /api/
Disallow: /account
Disallow: /account/
Disallow: /coming-soon
Disallow: /partner
Disallow: /blog/preview
Disallow: /blog/preview/

Sitemap: ${SITE_URL}/sitemap.xml
`;

export function normalizeRedirectPath(input) {
  let value = String(input || "").trim();
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      value = `${url.pathname}${url.search}` || "/";
    } catch {
      /* keep raw */
    }
  }
  if (!value.startsWith("/")) value = `/${value}`;
  if (value.length > 1 && value.endsWith("/")) value = value.slice(0, -1);
  return value;
}

export function serializeRedirect(row) {
  return {
    id: row.id,
    fromPath: row.fromPath,
    toPath: row.toPath,
    statusCode: Number(row.statusCode) || 301,
    enabled: Boolean(row.enabled),
    note: row.note || "",
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null
  };
}

export async function getRobotsTxt() {
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) return DEFAULT_ROBOTS_TXT;
    const row = await prisma.siteSettings.findUnique({ where: { id: "default" } });
    const custom = String(row?.robotsTxt || "").trim();
    return custom || DEFAULT_ROBOTS_TXT;
  } catch {
    return DEFAULT_ROBOTS_TXT;
  }
}

export async function listEnabledRedirectMap() {
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) return {};
    const rows = await prisma.redirect.findMany({
      where: { enabled: true },
      select: { fromPath: true, toPath: true, statusCode: true }
    });
    const map = {};
    for (const row of rows) {
      const from = normalizeRedirectPath(row.fromPath);
      if (!from) continue;
      map[from] = {
        to: normalizeRedirectPath(row.toPath) || "/",
        status: Number(row.statusCode) || 301
      };
      if (!from.endsWith("/") && from !== "/") {
        map[`${from}/`] = map[from];
      }
    }
    return map;
  } catch (error) {
    console.error("redirect map failed", error);
    return {};
  }
}

export async function buildSitemapEntries() {
  const base = SITE_URL.replace(/\/$/, "");
  const now = new Date();
  const entries = [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/services`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/book`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/amc`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${base}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/faqs`, lastModified: now, changeFrequency: "monthly", priority: 0.65 }
  ];

  const seen = new Set(entries.map((row) => row.url));

  function push(path, lastModified, priority = 0.7, changeFrequency = "monthly") {
    const clean = path.startsWith("/") ? path : `/${path}`;
    const url = `${base}${clean === "/" ? "/" : clean}`;
    if (seen.has(url)) return;
    seen.add(url);
    entries.push({
      url,
      lastModified: lastModified ? new Date(lastModified) : now,
      changeFrequency,
      priority
    });
  }

  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) return entries;

    const [posts, pages, services] = await Promise.all([
      prisma.blogPost.findMany({
        where: {
          status: "PUBLISHED",
          OR: [{ publishedAt: null }, { publishedAt: { lte: now } }]
        },
        select: { slug: true, updatedAt: true, publishedAt: true }
      }),
      prisma.page.findMany({
        where: { status: "PUBLISHED" },
        select: { slug: true, updatedAt: true, publishedAt: true }
      }),
      prisma.service.findMany({
        where: { status: "PUBLISHED", available: true },
        select: { slug: true, updatedAt: true }
      })
    ]);

    for (const post of posts) {
      if (!post.slug) continue;
      push(`/blog/${post.slug}`, post.updatedAt || post.publishedAt, 0.75, "monthly");
    }

    for (const page of pages) {
      if (!page.slug || page.slug === "home") continue;
      // CMS pages that mirror public routes (about/contact/services) stay as clean paths
      push(`/${page.slug}`, page.updatedAt || page.publishedAt, 0.7, "monthly");
    }

    // Public marketing URLs for services are still under /services flow;
    // include slug paths only when they are clean top-level marketing pages later.
    void services;
  } catch (error) {
    console.error("sitemap build failed", error);
  }

  try {
    const { blogSlugs } = await import("./legacy");
    for (const slug of blogSlugs()) {
      push(`/blog/${slug}`, now, 0.75, "monthly");
    }
  } catch {
    /* legacy optional */
  }

  return entries;
}
