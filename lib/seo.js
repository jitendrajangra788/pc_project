import { SITE_URL as SITE_URL_FROM_ENV } from "./site";

/** Prefer www — keep sitemap + canonicals on the same host. */
export const SITE_URL = SITE_URL_FROM_ENV || "https://www.skypc.in";
export const SITE_NAME = "SKYPC";
export const DEFAULT_OG_IMAGE = "/images/laptop-repair.jpg?v=4";
export const PHONE_DISPLAY = "+91 90246 83436";

/** Shared Next.js Metadata for public marketing pages. */
export function pageMetadata({
  title,
  description,
  path = "/",
  image = DEFAULT_OG_IMAGE,
  imageAlt = "",
  noIndex = false,
  canonicalUrl = "",
  keywords = "",
  type = "website"
}) {
  const pathCanonical = path.startsWith("/") ? path : `/${path}`;
  const custom = String(canonicalUrl || "").trim();
  let absoluteUrl;
  let alternatesCanonical;
  if (custom) {
    if (/^https?:\/\//i.test(custom)) {
      absoluteUrl = custom;
      try {
        const parsed = new URL(custom);
        alternatesCanonical = `${parsed.pathname}${parsed.search}` || "/";
      } catch {
        alternatesCanonical = custom;
      }
    } else {
      const rel = custom.startsWith("/") ? custom : `/${custom}`;
      absoluteUrl = `${SITE_URL}${rel}`;
      alternatesCanonical = rel;
    }
  } else {
    absoluteUrl = pathCanonical === "/" ? `${SITE_URL}/` : `${SITE_URL}${pathCanonical}`;
    alternatesCanonical = pathCanonical;
  }
  const img = image.startsWith("http") ? image : `${SITE_URL}${image}`;

  const keywordList = String(keywords || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  return {
    title,
    description,
    ...(keywordList.length ? { keywords: keywordList } : {}),
    alternates: { canonical: alternatesCanonical },
    robots: noIndex
      ? { index: false, follow: true }
      : { index: true, follow: true },
    openGraph: {
      type,
      locale: "en_IN",
      url: absoluteUrl,
      siteName: SITE_NAME,
      title,
      description,
      images: [{ url: img, width: 1200, height: 630, alt: imageAlt || title || SITE_NAME }]
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [img]
    }
  };
}

export function legacyPageMetadata(page, path, extras = {}) {
  return pageMetadata({
    title: page?.title || SITE_NAME,
    description:
      page?.description ||
      "Doorstep laptop repair, computer service, CCTV installation, printer repair and AMC in Jaipur.",
    path,
    ...extras
  });
}

/** Load published CMS Page SEO by slug (about, contact, services, home…). */
export async function getCmsPageSeo(slug) {
  try {
    const { prisma } = await import("./prisma");
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) return null;
    const row = await prisma.page.findFirst({
      where: { slug: String(slug || "").trim(), status: "PUBLISHED" }
    });
    if (!row) return null;
    return {
      title: row.seoTitle || row.title,
      description: row.seoDescription || "",
      slug: row.slug,
      h1: row.h1 || "",
      h2: row.h2 || "",
      h3: row.h3 || "",
      canonicalUrl: row.canonicalUrl || "",
      noIndex: Boolean(row.noIndex),
      schemaJson: row.schemaJson || ""
    };
  } catch {
    return null;
  }
}

export function cmsPageMetadata(seo, fallbackPath, extras = {}) {
  if (!seo) return null;
  return pageMetadata({
    title: seo.title,
    description: seo.description || extras.description,
    path: fallbackPath || `/${seo.slug}`,
    noIndex: seo.noIndex,
    canonicalUrl: seo.canonicalUrl,
    ...extras
  });
}

export function parseSchemaJson(raw) {
  const text = String(raw || "").trim();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Replace first H1 / H2 / H3 text in legacy HTML when CMS SEO headings are set. */
export function applySeoHeadings(html, { h1 = "", h2 = "", h3 = "" } = {}) {
  let next = String(html || "");
  if (h1) {
    next = next.replace(/<h1\b([^>]*)>[\s\S]*?<\/h1>/i, `<h1$1>${escapeHtml(h1)}</h1>`);
  }
  if (h2) {
    next = next.replace(/<h2\b([^>]*)>[\s\S]*?<\/h2>/i, `<h2$1>${escapeHtml(h2)}</h2>`);
  }
  if (h3) {
    next = next.replace(/<h3\b([^>]*)>[\s\S]*?<\/h3>/i, `<h3$1>${escapeHtml(h3)}</h3>`);
  }
  return next;
}
