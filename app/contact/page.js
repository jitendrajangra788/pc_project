import SiteFrame from "../../components/SiteFrame";
import JsonLd from "../../components/JsonLd";
import { safeReadLegacy } from "../../lib/legacy";
import { getCachedCmsPageSeo } from "../../lib/cms-cache";
import { applySeoHeadings, legacyPageMetadata, pageMetadata } from "../../lib/seo";

export const revalidate = 300;

export async function generateMetadata() {
  const page = safeReadLegacy("contact/index.html");
  const seo = await getCachedCmsPageSeo("contact");
  if (seo) {
    return pageMetadata({
      title: seo.title || page.title,
      description: seo.description || page.description,
      path: "/contact",
      noIndex: seo.noIndex,
      canonicalUrl: seo.canonicalUrl
    });
  }
  return legacyPageMetadata(page, "/contact");
}

export default async function ContactPage() {
  const page = safeReadLegacy("contact/index.html");
  const seo = await getCachedCmsPageSeo("contact");
  let html = page.html;
  if (seo) html = applySeoHeadings(html, seo);
  return (
    <>
      <JsonLd data={seo?.schemaJson} />
      <SiteFrame html={html} kind="site" />
    </>
  );
}
