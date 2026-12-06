import SiteFrame from "../../components/SiteFrame";
import { safeReadLegacy } from "../../lib/legacy";
import { legacyPageMetadata } from "../../lib/seo";
import { getCachedPublishedCategories, getCachedPublishedBrands } from "../../lib/cms-cache";
import { injectCategoriesData } from "../../lib/services";
import { injectBrandsData } from "../../lib/brands";

export const revalidate = 60;

export function generateMetadata() {
  const page = safeReadLegacy("book/index.html");
  return legacyPageMetadata(page, "/book", { image: "/images/laptop-repair.jpg?v=4" });
}

export default async function BookPage() {
  const page = safeReadLegacy("book/index.html");
  const [categories, brands] = await Promise.all([
    getCachedPublishedCategories(),
    getCachedPublishedBrands()
  ]);
  let html = page.html;
  if (categories.length) html = injectCategoriesData(html, categories);
  if (brands.length) html = injectBrandsData(html, brands);
  return <SiteFrame html={html} kind="site" />;
}
