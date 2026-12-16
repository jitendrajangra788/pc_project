import SiteFrame from "../../components/SiteFrame";
import { safeReadLegacy } from "../../lib/legacy";
import { getCachedCmsPageSeo } from "../../lib/cms-cache";
import { applySeoHeadings, legacyPageMetadata, pageMetadata } from "../../lib/seo";

export const revalidate = 300;

export async function generateMetadata() {
  const page = safeReadLegacy("refund/index.html");
  const seo = await getCachedCmsPageSeo("refund");
  if (seo) {
    return pageMetadata({
      title: seo.title || page.title,
      description: seo.description || page.description,
      path: "/refund",
      noIndex: seo.noIndex,
      canonicalUrl: seo.canonicalUrl
    });
  }
  return legacyPageMetadata(page, "/refund");
}

export default async function RefundPage() {
  const page = safeReadLegacy("refund/index.html");
  const seo = await getCachedCmsPageSeo("refund");
  let html = page.html;
  if (seo) html = applySeoHeadings(html, seo);
  return <SiteFrame html={html} kind="site" />;
}
