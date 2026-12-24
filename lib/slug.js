export function toSlug(input) {
  return String(input || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/**
 * Keeps `slug` in sync as the admin types `name`/`title`, until they type a custom slug.
 * Clearing the slug box re-enables auto-fill on the next keystroke.
 */
export function withAutoSlug(prev, nextName, nameKey = "name") {
  const prevName = prev?.[nameKey] || "";
  const prevSlug = String(prev?.slug || "").trim();
  const shouldSync = !prevSlug || prevSlug === toSlug(prevName);
  return {
    ...prev,
    [nameKey]: nextName,
    ...(shouldSync ? { slug: toSlug(nextName) } : {})
  };
}
