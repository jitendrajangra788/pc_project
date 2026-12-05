import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import CmsShell from "@/components/CmsShell";
import ProductCategoriesManager from "@/components/ProductCategoriesManager";
import { ensureProductCatalog, serializeProductCategory } from "@/lib/catalog";

export const metadata = {
  title: "Product Categories | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminProductCategoriesPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const catalog = await ensureProductCatalog();

  return (
    <CmsShell
      title="Product Categories"
      lead="Groups for parts and accessories — laptop parts, printers, networking, CCTV."
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost" href="/admin/products">
            Products
          </Link>
          <Link className="cms-btn cms-btn-primary" href="/admin/brands">
            Brands
          </Link>
        </>
      }
    >
      <ProductCategoriesManager initialItems={catalog.categories.map(serializeProductCategory)} />
    </CmsShell>
  );
}
