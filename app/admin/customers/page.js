import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CmsShell from "@/components/CmsShell";

export const metadata = {
  title: "Customers | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

function formatWhen(value) {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric"
    }).format(new Date(value));
  } catch {
    return "";
  }
}

export default async function AdminCustomersPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const { ensureCommerceExtras } = await import("@/lib/commerce");
  await ensureCommerceExtras();

  const items = await prisma.customer.findMany({
    include: { _count: { select: { bookings: true, orders: true } } },
    orderBy: { updatedAt: "desc" }
  });

  return (
    <CmsShell
      title="All Customers"
      lead="Accounts created from phone login / signup on the public site."
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost" href="/admin/bookings">
            Enquiries
          </Link>
          <Link className="cms-btn cms-btn-primary" href="/admin">
            Dashboard
          </Link>
        </>
      }
    >
      <article className="cms-card cms-card-flush">
        <div className="cms-table-toolbar">
          <p className="cms-muted" style={{ margin: 0, fontWeight: 700 }}>
            {items.length} customer{items.length === 1 ? "" : "s"}
          </p>
        </div>
        <div className="cms-table-wrap cms-table-wrap-flush">
          <table className="cms-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Bookings</th>
                <th>Orders</th>
                <th>Last login</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="cms-empty">No customers yet. Signups from the website appear here.</div>
                  </td>
                </tr>
              ) : (
                items.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <strong>{row.name || "—"}</strong>
                      {row.address ? (
                        <>
                          <br />
                          <span className="cms-muted">{row.address}</span>
                        </>
                      ) : null}
                    </td>
                    <td>{row.phone}</td>
                    <td>{row.email || "—"}</td>
                    <td>{row._count?.bookings ?? 0}</td>
                    <td>{row._count?.orders ?? 0}</td>
                    <td>{formatWhen(row.lastLogin || row.updatedAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </article>
    </CmsShell>
  );
}
