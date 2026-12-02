import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CmsShell from "@/components/CmsShell";
import ServicesManager from "@/components/ServicesManager";
import { serializeService } from "@/lib/services";

export const metadata = {
  title: "Services | SKYPC CMS",
  robots: { index: false, follow: false }
};

export default async function AdminServicesPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const [items, categories] = await Promise.all([
    prisma.service.findMany({
      include: { category: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
    }),
    prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] })
  ]);

  return (
    <CmsShell
      title="Services"
      lead="Edit services, booking categories, sub-issues, and starting prices. Published items power the site popup."
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost" href="/admin/media">
            Media
          </Link>
          <a className="cms-btn cms-btn-primary" href="/services" target="_blank" rel="noreferrer">
            Open /services
          </a>
        </>
      }
    >
      <ServicesManager
        initialItems={items.map(serializeService)}
        categories={categories.map((row) => ({ id: row.id, name: row.name, slug: row.slug }))}
      />
    </CmsShell>
  );
}
