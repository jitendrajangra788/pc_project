import SiteFrame from "../../components/SiteFrame";
import { safeReadLegacy } from "../../lib/legacy";
import { legacyPageMetadata } from "../../lib/seo";

export function generateMetadata() {
  const page = safeReadLegacy("about/index.html");
  return legacyPageMetadata(page, "/about");
}

export default function AboutPage() {
  const page = safeReadLegacy("about/index.html");
  return <SiteFrame html={page.html} kind="site" />;
}
