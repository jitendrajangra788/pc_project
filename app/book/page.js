import SiteFrame from "../../components/SiteFrame";
import { safeReadLegacy } from "../../lib/legacy";

export function generateMetadata() {
  const page = safeReadLegacy("book/index.html");
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: "/book" }
  };
}

export default function BookPage() {
  const page = safeReadLegacy("book/index.html");
  return <SiteFrame html={page.html} kind="site" />;
}
