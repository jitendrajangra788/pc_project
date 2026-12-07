import SiteFrame from "../../components/SiteFrame";
import { safeReadLegacy } from "../../lib/legacy";
import { applyHomepageToHtml } from "../../lib/homepage";
import { pageMetadata } from "../../lib/seo";
import {
  getCachedPublishedCategories,
  getCachedPublishedHome,
  getCachedHomepageServices,
  getCachedPublishedBrands
} from "../../lib/cms-cache";
import { applyServicesToHtml, injectCategoriesData } from "../../lib/services";
import { injectBrandsData } from "../../lib/brands";

export const revalidate = 300;

/**
 * Catch-all for service-flow deep links (/laptop-repair/screen/dell, …).
 * Keeps the homepage shell so Next.js soft-nav does not fall back to `/`.
 */
export async function generateMetadata() {
  try {
    const legacy = safeReadLegacy("index.html");
    return pageMetadata({
      title: legacy.title,
      description: legacy.description,
      path: "/",
      noIndex: true
    });
  } catch (error) {
    return pageMetadata({
      title: "SKYPC",
      description: "Doorstep laptop and computer repair in Jaipur.",
      path: "/",
      noIndex: true
    });
  }
}

export default async function FlowShellPage() {
  const legacy = safeReadLegacy("index.html");
  try {
    const [home, services, categories, brands] = await Promise.all([
      getCachedPublishedHome(),
      getCachedHomepageServices(),
      getCachedPublishedCategories(),
      getCachedPublishedBrands()
    ]);
    let html = home ? applyHomepageToHtml(legacy.html, home) : legacy.html;
    if (services.length) {
      html = applyServicesToHtml(html, services, { withImage: true });
    }
    if (categories.length) {
      html = injectCategoriesData(html, categories);
    }
    if (brands.length) {
      html = injectBrandsData(html, brands);
    }
    return <SiteFrame html={html} kind="site" />;
  } catch (error) {
    console.error("flow shell render failed", error);
    return <SiteFrame html={legacy.html} kind="site" />;
  }
}
