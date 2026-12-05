import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CmsShell from "@/components/CmsShell";
import ProductsDesk from "@/components/ProductsDesk";
import { ensureProductCatalog, serializeProduct } from "@/lib/catalog";

export const metadata = {
  title: "Products | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({ searchParams }) {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const params = await searchParams;
  const openCreate = params?.create === "1" || params?.create === "true";
  const editId = String(params?.edit || "").trim();

  const catalog = await ensureProductCatalog();
  const brands = await prisma.brand.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, slug: true }
  });

  return (
    <CmsShell
      title="All Products"
      lead="Parts and accessories linked to SKYPC services — screens, batteries, RAM, printer supplies."
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost" href="/admin/inventory">
            Inventory
          </Link>
          <Link className="cms-btn cms-btn-primary" href="/admin/products?create=1">
            + Add product
          </Link>
        </>
      }
    >
      <ProductsDesk
        initialItems={catalog.products.map(serializeProduct)}
        categories={catalog.categories.map((row) => ({ id: row.id, name: row.name, slug: row.slug }))}
        brands={brands}
        openCreate={openCreate}
        editId={editId}
      />
    </CmsShell>
  );
}
