import SiteFrame from "../../components/SiteFrame";
import { safeReadLegacy } from "../../lib/legacy";
import { legacyPageMetadata } from "../../lib/seo";
import { getCachedPublishedCategories } from "../../lib/cms-cache";
import { injectCategoriesData } from "../../lib/services";

export const revalidate = 60;

export function generateMetadata() {
  const page = safeReadLegacy("book/index.html");
  return legacyPageMetadata(page, "/book", { image: "/images/laptop-repair.jpg?v=4" });
}

export default async function BookPage() {
  const page = safeReadLegacy("book/index.html");
  const categories = await getCachedPublishedCategories();
  const html = categories.length
    ? injectCategoriesData(page.html, categories)
    : page.html;
  return <SiteFrame html={html} kind="site" />;
}
