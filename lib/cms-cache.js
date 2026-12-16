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
    const { ensureCmsFlowCatalog } = await import("./sub-services");
    const { listPublishedServices } = await import("./services");
    await ensureCmsFlowCatalog().catch(() => null);
    const items = await listPublishedServices();
    if (Array.isArray(items) && items.length) return items;
    const { buildFallbackPublishedServices } = await import("./flow-catalog");
    return buildFallbackPublishedServices();
  } catch (error) {
    console.error("services cms load failed", error);
    const { buildFallbackPublishedServices } = await import("./flow-catalog");
    return buildFallbackPublishedServices();
  }
}

async function loadHomepageServicesUncached() {
  try {
    const { listHomepageServices } = await import("./services");
    const items = await listHomepageServices();
    if (Array.isArray(items) && items.length) return items;
    const { buildFallbackPublishedServices } = await import("./flow-catalog");
    return buildFallbackPublishedServices();
  } catch (error) {
    console.error("homepage services cms load failed", error);
    const { buildFallbackPublishedServices } = await import("./flow-catalog");
    return buildFallbackPublishedServices();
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

async function loadPublicBlogCardsUncached() {
  try {
    const { listPublicBlogCards } = await import("./blog");
    return listPublicBlogCards();
  } catch (error) {
    console.error("blog cms load failed", error);
    return [];
  }
}

async function loadPublishedProductsUncached() {
  try {
    const { listPublishedProducts } = await import("./catalog");
    return listPublishedProducts();
  } catch (error) {
    console.error("products cms load failed", error);
    return [];
  }
}

async function loadPublishedBannersUncached() {
  try {
    const { listPublishedBanners } = await import("./commerce");
    return listPublishedBanners("home");
  } catch (error) {
    console.error("banners cms load failed", error);
    return [];
  }
}

async function loadPublishedReviewsUncached() {
  try {
    const { listPublishedReviews } = await import("./commerce");
    return listPublishedReviews(6);
  } catch (error) {
    console.error("reviews cms load failed", error);
    return [];
  }
}

const PUBLIC_REVALIDATE = 300;

async function loadSiteSettingsUncached() {
  try {
    const { ensureSiteSettings } = await import("./site-settings");
    return ensureSiteSettings();
  } catch (error) {
    console.error("site settings cms load failed", error);
    return null;
  }
}

async function loadCmsPageSeoUncached(slug) {
  try {
    const { getCmsPageSeo } = await import("./seo");
    return getCmsPageSeo(slug);
  } catch (error) {
    console.error("page seo cms load failed", error);
    return null;
  }
}

/** Cache CMS reads so Vercel cold pages do not wait on Neon every hit. */
export const getCachedPublishedHome = unstable_cache(loadPublishedHomeUncached, ["cms-home-published"], {
  revalidate: PUBLIC_REVALIDATE,
  tags: ["cms-home"]
});

export const getCachedPublishedServices = unstable_cache(
  loadPublishedServicesUncached,
  ["cms-services-published-v2"],
  { revalidate: PUBLIC_REVALIDATE, tags: ["cms-services"] }
);

export const getCachedHomepageServices = unstable_cache(
  loadHomepageServicesUncached,
  ["cms-homepage-services-v2"],
  { revalidate: PUBLIC_REVALIDATE, tags: ["cms-services", "cms-home"] }
);

export const getCachedPublishedCategories = unstable_cache(
  loadPublishedCategoriesUncached,
  ["cms-categories-published"],
  { revalidate: PUBLIC_REVALIDATE, tags: ["cms-categories"] }
);

export const getCachedPublishedFaqs = unstable_cache(loadPublishedFaqsUncached, ["cms-faqs-published"], {
  revalidate: PUBLIC_REVALIDATE,
  tags: ["cms-faqs"]
});

export const getCachedPublicBlogCards = unstable_cache(loadPublicBlogCardsUncached, ["cms-blog-cards-v2"], {
  revalidate: PUBLIC_REVALIDATE,
  tags: ["cms-blog"]
});

export const getCachedPublishedProducts = unstable_cache(
  loadPublishedProductsUncached,
  ["cms-products-published"],
  { revalidate: PUBLIC_REVALIDATE, tags: ["cms-products"] }
);

async function loadPublishedBrandsUncached() {
  try {
    const { listPublishedBrands } = await import("./brands");
    return listPublishedBrands();
  } catch (error) {
    console.error("brands cms load failed", error);
    return [];
  }
}

export const getCachedPublishedBrands = unstable_cache(
  loadPublishedBrandsUncached,
  ["cms-brands-published"],
  { revalidate: PUBLIC_REVALIDATE, tags: ["cms-brands", "cms-home"] }
);

export const getCachedPublishedBanners = unstable_cache(
  loadPublishedBannersUncached,
  ["cms-banners-published"],
  { revalidate: PUBLIC_REVALIDATE, tags: ["cms-banners", "cms-home"] }
);

export const getCachedPublishedReviews = unstable_cache(
  loadPublishedReviewsUncached,
  ["cms-reviews-published"],
  { revalidate: PUBLIC_REVALIDATE, tags: ["cms-reviews", "cms-home"] }
);

export const getCachedSiteSettings = unstable_cache(loadSiteSettingsUncached, ["cms-site-settings"], {
  revalidate: PUBLIC_REVALIDATE,
  tags: ["cms-settings"]
});

export function getCachedCmsPageSeo(slug) {
  const key = String(slug || "").trim() || "_";
  return unstable_cache(() => loadCmsPageSeoUncached(key), ["cms-page-seo", key], {
    revalidate: PUBLIC_REVALIDATE,
    tags: ["cms-pages", `cms-page-${key}`]
  })();
}
