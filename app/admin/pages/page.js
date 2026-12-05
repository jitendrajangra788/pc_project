import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import CmsShell from "@/components/CmsShell";
import PagesDesk from "@/components/PagesDesk";
import { ensureCommerceExtras, serializeSitePage } from "@/lib/commerce";

export const metadata = {
  title: "Website Pages | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminPagesPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const data = await ensureCommerceExtras();
  const items = data.pages.map(serializeSitePage);

  return (
    <CmsShell
      title="Website Pages"
      lead="Meta title, slug, headings, canonical / no-index, and JSON-LD for each CMS page. Homepage visual layout stays in the Homepage builder."
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost" href="/admin/blog">
            Blog
          </Link>
          <Link className="cms-btn cms-btn-primary" href="/admin/homepage">
            Homepage
          </Link>
        </>
      }
    >
      <PagesDesk initialItems={items} />
    </CmsShell>
  );
}
