import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import CmsShell from "@/components/CmsShell";
import OrdersDesk from "@/components/OrdersDesk";
import { ensureSampleOrders, serializeOrder } from "@/lib/orders";

export const metadata = {
  title: "Orders | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({ searchParams }) {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const params = await searchParams;
  const editId = String(params?.edit || "").trim();
  const items = await ensureSampleOrders();

  return (
    <CmsShell
      title="All Orders"
      lead="Shop orders for parts and accessories. Service doorstep requests stay under Service Enquiries."
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost" href="/admin/bookings">
            Service Enquiries
          </Link>
          <Link className="cms-btn cms-btn-primary" href="/admin/sub-services">
            Sub Categories
          </Link>
        </>
      }
    >
      <OrdersDesk initialItems={items.map(serializeOrder)} editId={editId} />
    </CmsShell>
  );
}
