import SiteFrame from "../../components/SiteFrame";
import { safeReadLegacy } from "../../lib/legacy";
import { isCmsDatabaseReady } from "../../lib/prisma";
import { legacyPageMetadata } from "../../lib/seo";
import {
  applyServicesToHtml,
  injectCategoriesData,
  listPublishedCategories,
  listPublishedServices
} from "../../lib/services";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const page = safeReadLegacy("services/index.html");
  return legacyPageMetadata(page, "/services", { image: "/images/cat-laptop.jpg?v=4" });
}

export default async function ServicesPage() {
  const page = safeReadLegacy("services/index.html");
  const [services, categories] = await Promise.all([
    isCmsDatabaseReady() ? listPublishedServices() : Promise.resolve([]),
    isCmsDatabaseReady() ? listPublishedCategories() : Promise.resolve([])
  ]);
  let html = services.length
    ? applyServicesToHtml(page.html, services, { withImage: true })
    : page.html;
  if (categories.length) {
    html = injectCategoriesData(html, categories);
  }
  return <SiteFrame html={html} kind="site" />;
}
