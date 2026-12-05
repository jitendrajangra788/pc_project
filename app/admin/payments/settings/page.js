import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import CmsShell from "@/components/CmsShell";
import PaymentSettingsForm from "@/components/PaymentSettingsForm";
import { ensureCommerceExtras, serializePaymentSettings } from "@/lib/commerce";

export const metadata = {
  title: "Payment Settings | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminPaymentSettingsPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const data = await ensureCommerceExtras();

  return (
    <CmsShell
      title="Payment Settings"
      lead="Razorpay / UPI keys and test mode. Keep secrets off public pages."
      actions={
        <Link className="cms-btn cms-btn-primary" href="/admin/payments">
          Transactions
        </Link>
      }
    >
      <PaymentSettingsForm initial={serializePaymentSettings(data.settings)} />
    </CmsShell>
  );
}
