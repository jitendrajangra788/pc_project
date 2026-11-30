import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CmsShell from "@/components/CmsShell";
import MediaLibrary from "@/components/MediaLibrary";
import { serializeMedia } from "@/lib/media";

export const metadata = {
  title: "Media Library | SKYPC CMS",
  robots: { index: false, follow: false }
};

export default async function AdminMediaPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const assets = await prisma.mediaAsset.findMany({
    orderBy: { createdAt: "desc" }
  });

  return (
    <CmsShell
      title="Media Library"
      lead="Upload and manage images for the homepage, services and other CMS modules. Files stay on this server."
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
