import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import CmsShell from "@/components/CmsShell";
import CmsComingSoon from "@/components/CmsComingSoon";

export async function renderAdminPlaceholder({ title, lead, label }) {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  return (
    <CmsShell title={title} lead={lead}>
      <CmsComingSoon label={label} />
    </CmsShell>
  );
}
