import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CmsShell from "@/components/CmsShell";
import CategoriesManager from "@/components/CategoriesManager";

export const metadata = {
  title: "Categories | SKYPC CMS",
  robots: { index: false, follow: false }
};

export default async function AdminCategoriesPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const items = await prisma.category.findMany({
    include: { _count: { select: { services: true } } },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
  });

  return (
    <CmsShell
      title="Categories"
      lead="Add, update or delete service categories used by the catalogue."
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost" href="/admin/services">
            Services
          </Link>
          <Link className="cms-btn cms-btn-primary" href="/admin/media">
            Media
          </Link>
        </>
      }
    >
      <CategoriesManager
        initialItems={items.map((row) => ({
          id: row.id,
          name: row.name,
          slug: row.slug,
          imageUrl: row.imageUrl || "",
          sortOrder: row.sortOrder,
          status: row.status,
          _count: row._count
        }))}
      />
    </CmsShell>
  );
}
