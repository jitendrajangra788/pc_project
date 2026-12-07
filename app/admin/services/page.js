import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CmsShell from "@/components/CmsShell";
import ServicesDesk from "@/components/ServicesDesk";
import { serializeService } from "@/lib/services";

export const metadata = {
  title: "All Services | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminServicesPage({ searchParams }) {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  const params = await searchParams;
  const openCreate = params?.create === "1" || params?.create === "true";
  const editId = String(params?.edit || "").trim();

  const [items, categories] = await Promise.all([
    prisma.service.findMany({
      include: {
        category: true,
        _count: { select: { subServices: true } }
      },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
    }),
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true, slug: true }
    })
  ]);

  return (
    <CmsShell
      title="All Services"
      lead="Tier 1 — Laptop, Desktop, CCTV… Upload images, set homepage visibility, then manage Categories and Sub Services."
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost" href="/admin/sub-services">
            Categories
          </Link>
          <Link className="cms-btn cms-btn-ghost" href="/admin/packages">
            Sub Services
          </Link>
          <Link className="cms-btn cms-btn-primary" href="/admin/services?create=1">
            + Add service
          </Link>
        </>
      }
    >
      <ServicesDesk
        initialItems={items.map(serializeService)}
        categories={categories}
        openCreate={openCreate}
        editId={editId}
      />
    </CmsShell>
  );
}
