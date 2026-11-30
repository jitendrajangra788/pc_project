import SiteFrame from "../../components/SiteFrame";
import { safeReadLegacy } from "../../lib/legacy";

export function generateMetadata() {
  const page = safeReadLegacy("blog/index.html");
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: "/blog" }
  };
}

export default function BlogPage() {
  const page = safeReadLegacy("blog/index.html");
  return <SiteFrame html={page.html} kind="site" />;
}
