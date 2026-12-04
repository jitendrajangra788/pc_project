export const SITE_URL = "https://skypc.in";
export const SITE_NAME = "SKYPC";
export const DEFAULT_OG_IMAGE = "/images/laptop-repair.jpg?v=4";
export const PHONE_DISPLAY = "+91 90246 83436";

/** Shared Next.js Metadata for public marketing pages. */
export function pageMetadata({
  title,
  description,
  path = "/",
  image = DEFAULT_OG_IMAGE,
  noIndex = false,
  type = "website"
}) {
  const canonical = path.startsWith("/") ? path : `/${path}`;
  const url = canonical === "/" ? `${SITE_URL}/` : `${SITE_URL}${canonical}`;
  const img = image.startsWith("http") ? image : `${SITE_URL}${image}`;

  return {
    title,
    description,
    alternates: { canonical },
    robots: noIndex
      ? { index: false, follow: true }
      : { index: true, follow: true },
    openGraph: {
      type,
      locale: "en_IN",
      url,
      siteName: SITE_NAME,
      title,
      description,
      images: [{ url: img, width: 1200, height: 630, alt: SITE_NAME }]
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
