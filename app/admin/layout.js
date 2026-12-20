import { auth } from "@/lib/auth";
import { versionedAsset } from "@/lib/asset-version";
import AdminSession from "@/components/AdminSession";

export default async function AdminLayout({ children }) {
  const session = await auth();
  return (
    <>
      {/* Stable public CSS — survives next build wiping `_next/static`. */}
      <link rel="stylesheet" href={versionedAsset("/css/cms-admin.css")} />
      <AdminSession session={session}>{children}</AdminSession>
    </>
  );
}
