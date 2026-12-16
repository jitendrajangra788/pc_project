/** Known booking-flow URL roots (must stay in sync with js/main.js FLOW_SERVICE_SLUGS). */
export const KNOWN_FLOW_SLUGS = new Set([
  "laptop-repair",
  "macbook-repair",
  "computer-repair",
  "cctv-installation",
  "custom-pc-build",
  "printer-repair",
  "wifi-repair",
  "amc-plans",
  "all-services"
]);

export const FLOW_RESERVED_SEGMENTS = new Set([
  "admin",
  "api",
  "book",
  "services",
  "products",
  "about",
  "contact",
  "faqs",
  "amc",
  "blog",
  "privacy",
  "terms",
  "refund",
  "partner",
  "coming-soon",
  "login",
  "account",
  "images",
  "uploads",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
  "_next",
  "media"
]);

function normalizeSegment(value) {
  return decodeURIComponent(String(value || ""))
    .trim()
    .toLowerCase();
}

/**
 * True when [...slug] should serve the homepage booking shell (not a hard 404).
 */
export function isServiceFlowPath(segments) {
  const parts = (Array.isArray(segments) ? segments : [segments])
    .map(normalizeSegment)
    .filter(Boolean);
  if (!parts.length) return false;
  if (FLOW_RESERVED_SEGMENTS.has(parts[0])) return false;
  return KNOWN_FLOW_SLUGS.has(parts[0]);
}
