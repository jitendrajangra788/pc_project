import "../../css/faqs-help.css";
import SiteFrame from "../../components/SiteFrame";
import { readLegacy } from "../../lib/legacy";
import { applyFaqsToHtml, listPublishedFaqs } from "../../lib/faqs";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const page = readLegacy("faqs/index.html");
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: "/faqs" }
  };
}

export default async function FaqsPage() {
  const page = readLegacy("faqs/index.html");
  const faqs = await listPublishedFaqs();
  const html = faqs.length ? applyFaqsToHtml(page.html, faqs) : page.html;
  return <SiteFrame html={html} kind="site" />;
}
