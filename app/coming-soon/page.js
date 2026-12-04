import SiteFrame from "../../components/SiteFrame";
import { safeReadLegacy } from "../../lib/legacy";
import { pageMetadata } from "../../lib/seo";

export function generateMetadata() {
  const page = safeReadLegacy("coming-soon/index.html");
  return pageMetadata({
    title: page.title,
    description: page.description,
    path: "/coming-soon",
    noIndex: true
  });
}

export default function ComingSoonPage() {
  const page = safeReadLegacy("coming-soon/index.html");
  return <SiteFrame html={page.html} kind="site" />;
}
