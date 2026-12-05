import SiteFrame from "../../components/SiteFrame";
import JsonLd from "../../components/JsonLd";
import { safeReadLegacy } from "../../lib/legacy";
import { getCachedCmsPageSeo } from "../../lib/cms-cache";
import { applySeoHeadings, legacyPageMetadata, pageMetadata } from "../../lib/seo";

export const revalidate = 300;

export async function generateMetadata() {
  const page = safeReadLegacy("about/index.html");
  const seo = await getCachedCmsPageSeo("about");
  if (seo) {
    return pageMetadata({
      title: seo.title || page.title,
      description: seo.description || page.description,
      path: "/about",
      noIndex: seo.noIndex,
      canonicalUrl: seo.canonicalUrl
    });
  }
  return legacyPageMetadata(page, "/about");
}

export default async function AboutPage() {
  const page = safeReadLegacy("about/index.html");
  const seo = await getCachedCmsPageSeo("about");
  let html = page.html;
  if (seo) html = applySeoHeadings(html, seo);
  return (
    <>
      <JsonLd data={seo?.schemaJson} />
      <SiteFrame html={html} kind="site" />
    </>
  );
}
