import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import CmsShell from "@/components/CmsShell";
import AttributesManager from "@/components/AttributesManager";
import { ensureProductCatalog, serializeAttribute } from "@/lib/catalog";

export const metadata = {
  title: "Attributes | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminAttributesPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const catalog = await ensureProductCatalog();

  return (
    <CmsShell
      title="Attributes"
      lead="Shared product options — capacity, warranty, condition, colour."
      actions={
        <Link className="cms-btn cms-btn-primary" href="/admin/products">
          Products
        </Link>
      }
    >
      <AttributesManager initialItems={catalog.attributes.map(serializeAttribute)} />
    </CmsShell>
  );
}
