import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import CmsShell from "@/components/CmsShell";
import HomepageManager from "@/components/HomepageManager";
import { ensureHomepage, serializeHomepage } from "@/lib/homepage";

export const metadata = {
  title: "Homepage Manager | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminHomepagePage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const page = serializeHomepage(await ensureHomepage());

  return (
    <CmsShell
      title="Homepage Builder"
      lead="Image ya text badalne ke baad Preview me turant dikhega — live site par tabhi aayega jab aap Publish changes dabao."
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost" href="/admin/media">
            Media
          </Link>
          <a className="cms-btn cms-btn-primary" href="/?v=live" target="_blank" rel="noreferrer">
            Open :3000 site
          </a>
        </>
      }
    >
      <HomepageManager initialPage={page} />
    </CmsShell>
  );
}
