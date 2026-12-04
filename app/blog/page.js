import SiteFrame from "../../components/SiteFrame";
import { safeReadLegacy } from "../../lib/legacy";
import { legacyPageMetadata } from "../../lib/seo";

export function generateMetadata() {
  const page = safeReadLegacy("blog/index.html");
  return legacyPageMetadata(page, "/blog", { image: "/images/laptop-repair.jpg?v=4" });
}

export default function BlogPage() {
  const page = safeReadLegacy("blog/index.html");
  return <SiteFrame html={page.html} kind="site" />;
}
