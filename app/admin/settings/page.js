import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import CmsShell from "@/components/CmsShell";
import SiteSettingsForm from "@/components/SiteSettingsForm";
import { ensureSiteSettings, serializeSiteSettings } from "@/lib/site-settings";

export const metadata = {
  title: "Settings | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const item = serializeSiteSettings(await ensureSiteSettings());

  return (
    <CmsShell
      title="General Settings"
      lead="Contact details and social links used across the SKYPC site."
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost" href="/admin/seo">
            SEO
          </Link>
          <Link className="cms-btn cms-btn-primary" href="/admin/settings/staff">
            Staff
          </Link>
        </>
      }
    >
      <SiteSettingsForm initial={item} mode="general" />
    </CmsShell>
  );
}
