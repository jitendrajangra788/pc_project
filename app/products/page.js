import SiteFrame from "../../components/SiteFrame";
import JsonLd from "../../components/JsonLd";
import { safeReadLegacy } from "../../lib/legacy";
import { getCachedCmsPageSeo, getCachedPublishedProducts } from "../../lib/cms-cache";
import { applySeoHeadings, legacyPageMetadata, pageMetadata } from "../../lib/seo";
import { applyProductsToHtml, ensureProductCatalog } from "../../lib/catalog";

export const revalidate = 300;

export async function generateMetadata() {
  const page = safeReadLegacy("products/index.html");
  const seo = await getCachedCmsPageSeo("products");
  if (seo) {
    return pageMetadata({
      title: seo.title || page.title,
      description: seo.description || page.description,
      path: "/products",
      image: "/images/laptop-repair.jpg?v=4",
      noIndex: seo.noIndex,
      canonicalUrl: seo.canonicalUrl
    });
  }
  return legacyPageMetadata(page, "/products", { image: "/images/laptop-repair.jpg?v=4" });
}

export default async function ProductsPage() {
  const page = safeReadLegacy("products/index.html");
  const seo = await getCachedCmsPageSeo("products");
  await ensureProductCatalog();
  const products = await getCachedPublishedProducts();
  let html = applyProductsToHtml(page.html, products);
  if (seo) html = applySeoHeadings(html, seo);
  return (
    <>
      <JsonLd data={seo?.schemaJson} />
      <SiteFrame html={html} kind="site" />
    </>
  );
}
