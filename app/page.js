import SiteFrame from "../components/SiteFrame";
import { safeReadLegacy } from "../lib/legacy";
import { isCmsDatabaseReady } from "../lib/prisma";
import { applyHomepageToHtml } from "../lib/homepage";
import { parseJson } from "../lib/cms";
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
    return {
      title: home?.seoTitle || legacy.title,
      description: home?.seoDescription || legacy.description,
      alternates: { canonical: "/" }
    };
  } catch (error) {
    console.error("homepage metadata failed", error);
    return {
      title: "SKYPC",
      description: "On-site computer, laptop, printer, CCTV and AMC service in Jaipur."
    };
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
    return <SiteFrame html={html} kind="site" shell="home" />;
  } catch (error) {
    console.error("homepage render failed", error);
    return <SiteFrame html={legacy.html} kind="site" shell="home" />;
  }
}
