import "../../css/faqs-help.css";
import SiteFrame from "../../components/SiteFrame";
import { safeReadLegacy } from "../../lib/legacy";
import { applyFaqsToHtml } from "../../lib/faqs";
import { legacyPageMetadata } from "../../lib/seo";
import { getCachedPublishedFaqs } from "../../lib/cms-cache";

export const revalidate = 60;

export async function generateMetadata() {
  const page = safeReadLegacy("faqs/index.html");
  return legacyPageMetadata(page, "/faqs");
}

export default async function FaqsPage() {
  const page = safeReadLegacy("faqs/index.html");
  const faqs = await getCachedPublishedFaqs();
  const html = faqs.length ? applyFaqsToHtml(page.html, faqs) : page.html;
  return <SiteFrame html={html} kind="site" />;
}
