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
