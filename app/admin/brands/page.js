import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import CmsShell from "@/components/CmsShell";
import BrandsManager from "@/components/BrandsManager";
import { ensureDefaultBrands, serializeBrand } from "@/lib/brands";

export const metadata = {
  title: "Brands | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminBrandsPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const items = await ensureDefaultBrands();

  return (
    <CmsShell
      title="Brands"
      lead="Device brands used in service booking (Dell, HP, Apple…). Edit logos and groups here."
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost" href="/admin/services">
            Services
          </Link>
          <Link className="cms-btn cms-btn-primary" href="/admin/products">
            Products
          </Link>
        </>
      }
    >
      <BrandsManager initialItems={items.map(serializeBrand)} />
    </CmsShell>
  );
}
