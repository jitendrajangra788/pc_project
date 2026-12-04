import SiteFrame from "../components/SiteFrame";
import { safeReadLegacy } from "../lib/legacy";
import {
  applyHomepageToHtml,
  normalizeHomeSeoDescription,
  normalizeHomeSeoTitle
} from "../lib/homepage";
import { pageMetadata } from "../lib/seo";
import {
  getCachedPublishedCategories,
  getCachedPublishedHome,
  getCachedPublishedServices
} from "../lib/cms-cache";
import { applyServicesToHtml, injectCategoriesData } from "../lib/services";

// Cache the public homepage HTML shell for faster Vercel TTFB.
export const revalidate = 60;

export async function generateMetadata() {
  try {
    const legacy = safeReadLegacy("index.html");
    const home = await getCachedPublishedHome();
    return pageMetadata({
      title: normalizeHomeSeoTitle(home?.seoTitle || legacy.title),
      description: normalizeHomeSeoDescription(home?.seoDescription || legacy.description),
      path: "/",
      image: "/images/laptop-repair.jpg?v=4"
    });
  } catch (error) {
    console.error("homepage metadata failed", error);
    return pageMetadata({
      title: "Laptop & Computer Repair Jaipur | Doorstep CCTV, Printer, AMC | SKYPC",
      description:
        "Doorstep laptop repair, MacBook service, computer repair, CCTV installation, printer repair and AMC in Durgapura, Jaipur.",
      path: "/"
    });
  }
}

export default async function HomePage() {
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
    console.error("homepage render failed", error);
    return <SiteFrame html={legacy.html} kind="site" />;
  }
}
