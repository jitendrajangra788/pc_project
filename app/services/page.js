import SiteFrame from "../../components/SiteFrame";
import { safeReadLegacy } from "../../lib/legacy";
import { isCmsDatabaseReady } from "../../lib/prisma";
import { applyServicesToHtml, listPublishedServices } from "../../lib/services";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const page = safeReadLegacy("services/index.html");
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: "/services" }
  };
}

export default async function ServicesPage() {
  const page = safeReadLegacy("services/index.html");
  const services = isCmsDatabaseReady() ? await listPublishedServices() : [];
  const html = services.length
    ? applyServicesToHtml(page.html, services, { withImage: true })
    : page.html;
  return <SiteFrame html={html} kind="site" />;
}
