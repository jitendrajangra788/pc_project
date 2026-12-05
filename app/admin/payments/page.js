import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import CmsShell from "@/components/CmsShell";
import PaymentsDesk from "@/components/PaymentsDesk";
import { ensureCommerceExtras, serializePayment } from "@/lib/commerce";

export const metadata = {
  title: "Payments | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const data = await ensureCommerceExtras();

  return (
    <CmsShell
      title="Transactions"
      lead="Payment captures linked to shop orders — mark pending payments as paid."
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost" href="/admin/payments/refunds">
            Refunds
          </Link>
          <Link className="cms-btn cms-btn-primary" href="/admin/payments/settings">
            Settings
          </Link>
        </>
      }
    >
      <PaymentsDesk initialItems={data.payments.map(serializePayment)} />
    </CmsShell>
  );
}
