import { unstable_cache } from "next/cache";
import { parseJson } from "./cms";
import { isCmsDatabaseReady } from "./prisma";

async function loadPublishedHomeUncached() {
  if (!isCmsDatabaseReady()) return null;
  try {
    const { getPrisma } = await import("./prisma");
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

async function loadPublishedServicesUncached() {
  try {
    const { listPublishedServices } = await import("./services");
    return listPublishedServices();
  } catch (error) {
    console.error("services cms load failed", error);
    return [];
  }
}

async function loadPublishedCategoriesUncached() {
  try {
    const { listPublishedCategories } = await import("./services");
    return listPublishedCategories();
  } catch (error) {
    console.error("categories cms load failed", error);
    return [];
  }
}

async function loadPublishedFaqsUncached() {
  try {
    const { listPublishedFaqs } = await import("./faqs");
    return listPublishedFaqs();
  } catch (error) {
    console.error("faqs cms load failed", error);
    return [];
  }
}

/** Cache CMS reads so Vercel cold pages do not wait on Neon every hit. */
export const getCachedPublishedHome = unstable_cache(loadPublishedHomeUncached, ["cms-home-published"], {
  revalidate: 60,
  tags: ["cms-home"]
});

export const getCachedPublishedServices = unstable_cache(
  loadPublishedServicesUncached,
  ["cms-services-published"],
  { revalidate: 60, tags: ["cms-services"] }
);

export const getCachedPublishedCategories = unstable_cache(
  loadPublishedCategoriesUncached,
  ["cms-categories-published"],
  { revalidate: 60, tags: ["cms-categories"] }
);

export const getCachedPublishedFaqs = unstable_cache(loadPublishedFaqsUncached, ["cms-faqs-published"], {
  revalidate: 60,
  tags: ["cms-faqs"]
});
