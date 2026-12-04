import SiteFrame from "../../components/SiteFrame";
import { safeReadLegacy } from "../../lib/legacy";
import { applyHomepageToHtml } from "../../lib/homepage";
import { pageMetadata } from "../../lib/seo";
import {
  getCachedPublishedCategories,
  getCachedPublishedHome,
  getCachedPublishedServices
} from "../../lib/cms-cache";
import { applyServicesToHtml, injectCategoriesData } from "../../lib/services";

export const revalidate = 60;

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
    const [home, services, categories] = await Promise.all([
      getCachedPublishedHome(),
      getCachedPublishedServices(),
      getCachedPublishedCategories()
    ]);
    let html = home ? applyHomepageToHtml(legacy.html, home) : legacy.html;
    if (services.length) {
      html = applyServicesToHtml(html, services, { withImage: true });
    }
    if (categories.length) {
      html = injectCategoriesData(html, categories);
    }
    return <SiteFrame html={html} kind="site" />;
  } catch (error) {
    console.error("flow shell render failed", error);
    return <SiteFrame html={legacy.html} kind="site" />;
  }
}
