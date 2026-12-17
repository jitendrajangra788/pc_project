import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import CmsShell from "@/components/CmsShell";
import HomepageManager from "@/components/HomepageManager";
import { ensureHomepage, serializeHomepage } from "@/lib/homepage";

export const metadata = {
  title: "Homepage | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminHomepagePage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const page = serializeHomepage(await ensureHomepage());

  return (
    <CmsShell
      title="Homepage"
      lead="Poori home page yahan se manage karo — sections, slides, SEO. Preview pehle, Publish ke baad live."
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost cms-btn-compact" href="/admin/banners">
            Banners
          </Link>
          <Link className="cms-btn cms-btn-ghost cms-btn-compact" href="/admin/media">
            Media
          </Link>
        </>
      }
    >
      <HomepageManager initialPage={page} />
    </CmsShell>
  );
}
