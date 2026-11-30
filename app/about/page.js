import SiteFrame from "../../components/SiteFrame";
import { safeReadLegacy } from "../../lib/legacy";

export function generateMetadata() {
  const page = safeReadLegacy("about/index.html");
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: "/about" }
  };
}

export default function AboutPage() {
  const page = safeReadLegacy("about/index.html");
  return <SiteFrame html={page.html} kind="site" />;
}
