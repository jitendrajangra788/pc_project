import { revalidatePath, revalidateTag } from "next/cache";

export function revalidateCmsHome() {
  revalidateTag("cms-home");
  revalidateTag("cms-banners");
  revalidateTag("cms-reviews");
  revalidatePath("/");
  revalidatePath("/", "layout");
}

export function revalidateCmsServices() {
  revalidateTag("cms-services");
  revalidateTag("cms-home");
  revalidatePath("/");
  revalidatePath("/services");
}

export function revalidateCmsCategories() {
  revalidateTag("cms-categories");
  revalidateTag("cms-services");
  revalidateTag("cms-home");
  revalidatePath("/");
  revalidatePath("/services");
  revalidatePath("/book");
}

export function revalidateCmsFaqs() {
  revalidateTag("cms-faqs");
  revalidatePath("/faqs");
}

export function revalidateCmsBlog(slug) {
  revalidateTag("cms-blog");
  revalidatePath("/blog");
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  revalidatePath("/rss.xml");
  revalidatePath("/feed.xml");
  if (slug) {
    revalidatePath(`/blog/${slug}`);
    revalidatePath(`/blog/preview/${slug}`);
  }
}

export function revalidateCmsProducts() {
  revalidateTag("cms-products");
  revalidatePath("/products");
}

export function revalidateCmsBrands() {
  revalidateTag("cms-brands");
  revalidateTag("cms-home");
  revalidatePath("/");
  revalidatePath("/services");
  revalidatePath("/book");
}

export function revalidateCmsBanners() {
  revalidateTag("cms-banners");
  revalidateTag("cms-home");
  revalidatePath("/");
  revalidatePath("/", "layout");
}

export function revalidateCmsReviews() {
  revalidateTag("cms-reviews");
  revalidateTag("cms-home");
  revalidatePath("/");
}

export function revalidateCmsRedirects() {
  revalidateTag("cms-redirects");
  revalidatePath("/api/public/redirect-map");
}

export function revalidateCmsSubServices() {
  revalidateTag("cms-sub-services");
  revalidateTag("cms-services");
  revalidateTag("cms-home");
  revalidatePath("/");
  revalidatePath("/services");
}

export function revalidateCmsSettings() {
  revalidateTag("cms-settings");
}

export function revalidateCmsPages(slug) {
  revalidateTag("cms-pages");
  if (slug) revalidateTag(`cms-page-${slug}`);
  if (slug === "home") revalidateTag("cms-home");
  if (slug) revalidatePath(slug === "home" ? "/" : `/${slug}`);
}
