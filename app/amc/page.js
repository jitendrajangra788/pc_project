import SiteFrame from "../../components/SiteFrame";
import { safeReadLegacy } from "../../lib/legacy";

export function generateMetadata() {
  const page = safeReadLegacy("amc/index.html");
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: "/amc" }
  };
}

export default function AmcPage() {
  const page = safeReadLegacy("amc/index.html");
  return <SiteFrame html={page.html} kind="site" />;
}
