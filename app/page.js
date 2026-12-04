import SiteFrame from "../components/SiteFrame";
import { safeReadLegacy } from "../lib/legacy";
import { isCmsDatabaseReady } from "../lib/prisma";
import {
  applyHomepageToHtml,
  normalizeHomeSeoDescription,
  normalizeHomeSeoTitle
} from "../lib/homepage";
import { parseJson } from "../lib/cms";
import { pageMetadata } from "../lib/seo";
import {
  applyServicesToHtml,
  injectCategoriesData,
  listPublishedCategories,
  listPublishedServices
} from "../lib/services";

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function loadPublishedHome() {
  if (!isCmsDatabaseReady()) return null;
  try {
    const { getPrisma } = await import("../lib/prisma");
    const prisma = getPrisma();
    if (!prisma) return null;
    const page = await prisma.page.findUnique({
      where: { slug: "home" },
      include: { sections: { orderBy: { sortOrder: "asc" } } }
    });
    if (!page || page.status !== "PUBLISHED") return null;
    return {
      ...page,
      sections: page.sections.map((section) => ({
        ...section,
        content: parseJson(section.contentJson, {})
      }))
    };
  } catch (error) {
    console.error("homepage cms load failed", error);
    return null;
  }
}

export async function generateMetadata() {
  try {
    const legacy = safeReadLegacy("index.html");
    const home = await loadPublishedHome();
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
      loadPublishedHome(),
      isCmsDatabaseReady() ? listPublishedServices() : Promise.resolve([]),
      isCmsDatabaseReady() ? listPublishedCategories() : Promise.resolve([])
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
