import SiteFrame from "../../components/SiteFrame";
import { safeReadLegacy } from "../../lib/legacy";

export function generateMetadata() {
  const page = safeReadLegacy("contact/index.html");
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: "/contact" }
  };
}

export default function ContactPage() {
  const page = safeReadLegacy("contact/index.html");
  return <SiteFrame html={page.html} kind="site" />;
}
