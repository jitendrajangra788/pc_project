import SiteFrame from "../../components/SiteFrame";
import { safeReadLegacy } from "../../lib/legacy";

export function generateMetadata() {
  const page = safeReadLegacy("coming-soon/index.html");
  return {
    title: page.title,
    description: page.description,
    robots: { index: false, follow: true },
    alternates: { canonical: "/coming-soon" }
  };
}

export default function ComingSoonPage() {
  const page = safeReadLegacy("coming-soon/index.html");
  return <SiteFrame html={page.html} kind="site" />;
}
