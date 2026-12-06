import { revalidateTag } from "next/cache";

export function revalidateCmsHome() {
  revalidateTag("cms-home");
}

export function revalidateCmsServices() {
  revalidateTag("cms-services");
  revalidateTag("cms-home");
}

export function revalidateCmsCategories() {
  revalidateTag("cms-categories");
  revalidateTag("cms-services");
  revalidateTag("cms-home");
}

export function revalidateCmsFaqs() {
  revalidateTag("cms-faqs");
}

export function revalidateCmsBlog() {
  revalidateTag("cms-blog");
}

export function revalidateCmsProducts() {
  revalidateTag("cms-products");
}

export function revalidateCmsSubServices() {
  revalidateTag("cms-sub-services");
  revalidateTag("cms-services");
  revalidateTag("cms-home");
}

export function revalidateCmsSettings() {
  revalidateTag("cms-settings");
}

export function revalidateCmsPages(slug) {
  revalidateTag("cms-pages");
  if (slug) revalidateTag(`cms-page-${slug}`);
  if (slug === "home") revalidateTag("cms-home");
}
