import SiteFrame from "@/components/SiteFrame";
import { readLegacy } from "@/lib/legacy";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import "@/css/admin.css";

export const metadata = {
  title: "Legacy desk | SKYPC",
  robots: { index: false, follow: false }
};

export default async function LegacyAdminPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  const page = readLegacy("admin/index.html");
  return <SiteFrame html={page.html} kind="desk" />;
}
