import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import CmsShell from "@/components/CmsShell";
import SiteSettingsForm from "@/components/SiteSettingsForm";
import { ensureSiteSettings, serializeSiteSettings } from "@/lib/site-settings";

export const metadata = {
  title: "SEO Settings | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminSeoPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const item = serializeSiteSettings(await ensureSiteSettings());

  return (
    <CmsShell
      title="Technical SEO"
      lead="Defaults, robots.txt, GA4 / Tag Manager and Search Console — sitemap updates itself when you publish."
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost" href="/admin/redirects">
            Redirects
          </Link>
          <a className="cms-btn cms-btn-primary" href="/sitemap.xml" target="_blank" rel="noreferrer">
            Sitemap
          </a>
        </>
      }
    >
      <SiteSettingsForm initial={item} mode="seo" />
    </CmsShell>
  );
}
