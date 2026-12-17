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
      lead="Home banners = live homepage slider. Jo yahan add/edit/delete karoge wahi public site pe lagega — delete ke baad wapas seed nahi hoga."
      actions={
        <Link className="cms-btn" href="/admin/homepage">
          Homepage builder
        </Link>
      }
    >
      <BannersManager initialItems={data.banners.map(serializeBanner)} />
    </CmsShell>
  );
}
