import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import CmsShell from "@/components/CmsShell";
import InventoryDesk from "@/components/InventoryDesk";
import { ensureProductCatalog, serializeProduct } from "@/lib/catalog";

export const metadata = {
  title: "Inventory | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const catalog = await ensureProductCatalog();

  return (
    <CmsShell
      title="Inventory"
      lead="Stock levels for catalogue products. Low stock (≤10) is highlighted."
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost" href="/admin/products">
            Products
          </Link>
          <Link className="cms-btn cms-btn-primary" href="/admin/products?create=1">
            + Add product
          </Link>
        </>
      }
    >
      <InventoryDesk initialItems={catalog.products.map(serializeProduct)} />
    </CmsShell>
  );
}
