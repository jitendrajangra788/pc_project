import { auth } from "@/lib/auth";
import AdminSession from "@/components/AdminSession";

const ADMIN_CSS_HREF = "/css/cms-admin.css?v=81";

export default async function AdminLayout({ children }) {
  const session = await auth();
  return (
    <>
      {/* Stable public CSS — survives next build wiping `_next/static`. */}
      <link rel="stylesheet" href={ADMIN_CSS_HREF} />
      <AdminSession session={session}>{children}</AdminSession>
    </>
  );
}
