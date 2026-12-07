import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CmsShell from "@/components/CmsShell";
import SubServicesDesk from "@/components/SubServicesDesk";
import {
  ensureCmsFlowCatalog,
  ensureSubServicesFromServices,
  serializeSubService
} from "@/lib/sub-services";
import { ensureDefaultBrands, serializeBrand } from "@/lib/brands";

export const metadata = {
  title: "Sub Categories | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminSubServicesPage({ searchParams }) {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  const params = await searchParams;
  const openCreate = params?.create === "1" || params?.create === "true";
  const editId = String(params?.edit || "").trim();
  const defaultServiceId = String(params?.serviceId || "").trim();

  await ensureSubServicesFromServices();
  await ensureCmsFlowCatalog();
  const brandRows = await ensureDefaultBrands();
  const items = await prisma.subService.findMany({
    include: { service: { select: { id: true, name: true, slug: true } } },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
  });
  const services = await prisma.service.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, slug: true }
  });

  return (
    <CmsShell
      title="Categories"
      lead="Tier 2 — Screen / Battery tile (no category price). Nested 3. Sub Services with price + brands."
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost" href="/admin/packages">
            Sub Services
          </Link>
          <Link className="cms-btn cms-btn-primary" href="/admin/sub-services?create=1">
            + Add
          </Link>
        </>
      }
    >
      <SubServicesDesk
        initialItems={items.map(serializeSubService)}
        services={services}
        brands={brandRows.map(serializeBrand)}
        defaultServiceId={defaultServiceId}
        openCreate={openCreate}
        editId={editId}
      />
    </CmsShell>
  );
}
