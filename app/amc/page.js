import SiteFrame from "../../components/SiteFrame";
import { safeReadLegacy } from "../../lib/legacy";
import { legacyPageMetadata } from "../../lib/seo";

export function generateMetadata() {
  const page = safeReadLegacy("amc/index.html");
  return legacyPageMetadata(page, "/amc", { image: "/images/computer-amc.jpg?v=4" });
}

export default function AmcPage() {
  const page = safeReadLegacy("amc/index.html");
  return <SiteFrame html={page.html} kind="site" />;
}
