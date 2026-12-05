import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import CmsShell from "@/components/CmsShell";
import MediaLibrary from "@/components/MediaLibrary";
import { ensureSiteImagesInMedia, serializeMedia } from "@/lib/media";

export const metadata = {
  title: "Media Library | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const assets = await ensureSiteImagesInMedia();

  return (
    <CmsShell
      title="Media Library"
      lead="Site images and uploads live here. Pick them for services, categories, blog and homepage."
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost" href="/admin">
            Dashboard
          </Link>
          <Link className="cms-btn cms-btn-primary" href="/admin/homepage">
            Homepage
          </Link>
        </>
      }
    >
      <MediaLibrary initialAssets={assets.map(serializeMedia)} />
    </CmsShell>
  );
}
