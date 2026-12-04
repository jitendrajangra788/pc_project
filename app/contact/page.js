import SiteFrame from "../../components/SiteFrame";
import { safeReadLegacy } from "../../lib/legacy";
import { legacyPageMetadata } from "../../lib/seo";

export function generateMetadata() {
  const page = safeReadLegacy("contact/index.html");
  return legacyPageMetadata(page, "/contact");
}

export default function ContactPage() {
  const page = safeReadLegacy("contact/index.html");
  return <SiteFrame html={page.html} kind="site" />;
}
