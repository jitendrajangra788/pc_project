import SiteFrame from "../../components/SiteFrame";
import { safeReadLegacy } from "../../lib/legacy";
import { isCmsDatabaseReady } from "../../lib/prisma";
import { injectCategoriesData, listPublishedCategories } from "../../lib/services";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  const page = safeReadLegacy("book/index.html");
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: "/book" }
  };
}

export default async function BookPage() {
  const page = safeReadLegacy("book/index.html");
  const categories = isCmsDatabaseReady() ? await listPublishedCategories() : [];
  const html = categories.length
    ? injectCategoriesData(page.html, categories)
    : page.html;
  return <SiteFrame html={html} kind="site" />;
}
