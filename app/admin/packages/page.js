import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CmsShell from "@/components/CmsShell";
import PackagesDesk from "@/components/PackagesDesk";
import {
  ensureCmsFlowCatalog,
  ensureSubServicesFromServices,
  serializeSubService
} from "@/lib/sub-services";
import { ensureDefaultBrands, serializeBrand } from "@/lib/brands";

export const metadata = {
  title: "Sub Services | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminPackagesPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  await ensureSubServicesFromServices();
  await ensureCmsFlowCatalog();
  const brandRows = await ensureDefaultBrands();

  const items = await prisma.subService.findMany({
    include: { service: { select: { id: true, name: true, slug: true } } },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
  });

  return (
    <CmsShell
      title="Sub Services"
      lead="Tier 3 — price, brands, duration, image & SEO. Parent = Category (Screen)."
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost" href="/admin/sub-services">
            Categories
          </Link>
          <Link className="cms-btn cms-btn-ghost" href="/admin/brands">
            Brands
          </Link>
          <Link className="cms-btn cms-btn-primary" href="/admin/packages">
            + Add
          </Link>
        </>
      }
    >
      <PackagesDesk
        initialSubServices={items.map(serializeSubService)}
        brands={brandRows.map(serializeBrand)}
      />
    </CmsShell>
  );
}
