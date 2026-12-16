import SiteFrame from "../components/SiteFrame";
import JsonLd from "../components/JsonLd";
import { safeReadLegacy } from "../lib/legacy";
import {
  applyHomepageToHtml,
  homepageHasHeroSlides,
  normalizeHomeSeoDescription,
  normalizeHomeSeoTitle
} from "../lib/homepage";
import { pageMetadata } from "../lib/seo";
import {
  getCachedPublishedCategories,
  getCachedPublishedHome,
  getCachedHomepageServices,
  getCachedPublicBlogCards,
  getCachedPublishedBanners,
  getCachedPublishedReviews,
  getCachedPublishedBrands
} from "../lib/cms-cache";
import { applyServicesToHtml, injectCategoriesData } from "../lib/services";
import { injectBrandsData } from "../lib/brands";
import { applyBlogListToHtml, ensureLegacyBlogPostsImported } from "../lib/blog";
import { applyHomeBannersToHtml, applyHomeReviewsToHtml } from "../lib/commerce";

// Cache the public homepage HTML shell for faster Vercel TTFB.
export const revalidate = 300;

export async function generateMetadata() {
  try {
    const legacy = safeReadLegacy("index.html");
    const home = await getCachedPublishedHome();
    return pageMetadata({
      title: normalizeHomeSeoTitle(home?.seoTitle || legacy.title),
      description: normalizeHomeSeoDescription(home?.seoDescription || legacy.description),
      path: "/",
      image: "/images/laptop-repair.jpg?v=4",
      noIndex: Boolean(home?.noIndex),
      canonicalUrl: home?.canonicalUrl || ""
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
    // Do not block first HTML on one-time import — improves TTFB / LCP.
    void ensureLegacyBlogPostsImported();
    const [home, services, categories, blogCards, banners, reviews, brands] = await Promise.all([
      getCachedPublishedHome(),
      getCachedHomepageServices(),
      getCachedPublishedCategories(),
      getCachedPublicBlogCards(),
      getCachedPublishedBanners(),
      getCachedPublishedReviews(),
      getCachedPublishedBrands()
    ]);
    let html = home ? applyHomepageToHtml(legacy.html, home) : legacy.html;
    // Homepage Builder hero slides win when published. Banners only fill the
    // gap when the homepage has no hero slides (or is still draft).
    if (banners.length && !homepageHasHeroSlides(home)) {
      html = applyHomeBannersToHtml(html, banners);
    }
    if (services.length) {
      html = applyServicesToHtml(html, services, { withImage: true });
    }
    if (categories.length) {
      html = injectCategoriesData(html, categories);
    }
    if (brands.length) {
      html = injectBrandsData(html, brands);
    }
    if (reviews.length) {
      html = applyHomeReviewsToHtml(html, reviews);
    }
    // Newest published first — same 4-card homepage strip as before.
    const homeBlogs = (blogCards || []).slice(0, 4);
    if (homeBlogs.length) {
      html = applyBlogListToHtml(html, homeBlogs);
    }
    return (
      <>
        <JsonLd data={home?.schemaJson} />
        <SiteFrame html={html} kind="site" />
      </>
    );
  } catch (error) {
    console.error("homepage render failed", error);
    return <SiteFrame html={legacy.html} kind="site" />;
  }
}
