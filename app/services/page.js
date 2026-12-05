import SiteFrame from "../../components/SiteFrame";
import JsonLd from "../../components/JsonLd";
import { safeReadLegacy } from "../../lib/legacy";
import {
  getCachedCmsPageSeo,
  getCachedPublishedCategories,
  getCachedPublishedServices
} from "../../lib/cms-cache";
import { applySeoHeadings, legacyPageMetadata, pageMetadata } from "../../lib/seo";
import { applyServicesToHtml, injectCategoriesData } from "../../lib/services";

export const revalidate = 300;

export async function generateMetadata() {
  const page = safeReadLegacy("services/index.html");
  const seo = await getCachedCmsPageSeo("services");
  if (seo) {
    return pageMetadata({
      title: seo.title || page.title,
      description: seo.description || page.description,
      path: "/services",
      image: "/images/cat-laptop.jpg?v=4",
      noIndex: seo.noIndex,
      canonicalUrl: seo.canonicalUrl
    });
  }
  return legacyPageMetadata(page, "/services", { image: "/images/cat-laptop.jpg?v=4" });
}

export default async function ServicesPage() {
  const page = safeReadLegacy("services/index.html");
  const [services, categories, seo] = await Promise.all([
    getCachedPublishedServices(),
    getCachedPublishedCategories(),
    getCachedCmsPageSeo("services")
  ]);
  let html = services.length
    ? applyServicesToHtml(page.html, services, { withImage: true })
    : page.html;
  if (categories.length) {
    html = injectCategoriesData(html, categories);
  }
  if (seo) html = applySeoHeadings(html, seo);
  return (
    <>
      <JsonLd data={seo?.schemaJson} />
      <SiteFrame html={html} kind="site" />
    </>
  );
}
