import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import CmsShell from "@/components/CmsShell";
import RefundsDesk from "@/components/RefundsDesk";
import { ensureCommerceExtras, serializeRefund } from "@/lib/commerce";

export const metadata = {
  title: "Refunds | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminRefundsPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const data = await ensureCommerceExtras();

  return (
    <CmsShell
      title="Refunds"
      lead="Process or reject refund requests against captured payments."
      actions={
        <Link className="cms-btn cms-btn-primary" href="/admin/payments">
          Transactions
        </Link>
      }
    >
      <RefundsDesk initialItems={data.refunds.map(serializeRefund)} />
    </CmsShell>
  );
}