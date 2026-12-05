import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CmsShell from "@/components/CmsShell";
import RedirectsManager from "@/components/RedirectsManager";
import { serializeRedirect } from "@/lib/seo-automation";

export const metadata = {
  title: "Redirects | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminRedirectsPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const rows = await prisma.redirect.findMany({ orderBy: { updatedAt: "desc" } });

  return (
    <CmsShell
      title="301 Redirect Manager"
      lead="Map old WordPress (or changed) URLs to new paths so rankings and backlinks stay intact."
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost" href="/admin/seo">
            SEO Settings
          </Link>
          <a className="cms-btn cms-btn-primary" href="/sitemap.xml" target="_blank" rel="noreferrer">
            View sitemap
          </a>
        </>
      }
    >
      <RedirectsManager initialItems={rows.map(serializeRedirect)} />
    </CmsShell>
  );
}
