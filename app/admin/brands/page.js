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
      lead="Published brands appear on the live Select brand step. Set group (laptop / desktop / printer) so the right services show them."
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost" href="/admin/categories">
            Categories
          </Link>
          <Link className="cms-btn cms-btn-ghost" href="/admin/sub-services">
            Sub Categories
          </Link>
        </>
      }
    >
      <BrandsManager initialItems={items.map(serializeBrand)} />
    </CmsShell>
  );
}
