import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import CmsShell from "@/components/CmsShell";
import BannersManager from "@/components/BannersManager";
import { ensureCommerceExtras, serializeBanner } from "@/lib/commerce";

export const metadata = {
  title: "Banners | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminBannersPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const data = await ensureCommerceExtras();

  return (
    <CmsShell
      title="Banners"
      lead="Published home banners replace the homepage hero slider. Keep status Published."
      actions={
        <Link className="cms-btn cms-btn-primary" href="/admin/homepage">
          Homepage
        </Link>
      }
    >
      <BannersManager initialItems={data.banners.map(serializeBanner)} />
    </CmsShell>
  );
}
