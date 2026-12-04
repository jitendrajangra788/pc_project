import SiteFrame from "../../components/SiteFrame";
import { safeReadLegacy } from "../../lib/legacy";
import { legacyPageMetadata } from "../../lib/seo";
import {
  getCachedPublishedCategories,
  getCachedPublishedServices
} from "../../lib/cms-cache";
import { applyServicesToHtml, injectCategoriesData } from "../../lib/services";

export const revalidate = 60;

export async function generateMetadata() {
  const page = safeReadLegacy("services/index.html");
  return legacyPageMetadata(page, "/services", { image: "/images/cat-laptop.jpg?v=4" });
}

export default async function ServicesPage() {
  const page = safeReadLegacy("services/index.html");
  const [services, categories] = await Promise.all([
    getCachedPublishedServices(),
    getCachedPublishedCategories()
  ]);
  let html = services.length
    ? applyServicesToHtml(page.html, services, { withImage: true })
    : page.html;
  if (categories.length) {
    html = injectCategoriesData(html, categories);
  }
  return <SiteFrame html={html} kind="site" />;
}
