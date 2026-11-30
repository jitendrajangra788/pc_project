import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CmsShell from "@/components/CmsShell";
import BookingActions from "@/components/BookingActions";

export const metadata = {
  title: "Bookings | SKYPC CMS",
  robots: { index: false, follow: false }
};

export default async function AdminBookingsPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const items = await prisma.booking.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <CmsShell
      title="Bookings"
      lead="Customer booking requests stored in the CMS database."
      actions={
        <Link className="cms-btn cms-btn-ghost" href="/admin">
          Back to dashboard
        </Link>
      }
    >
      <article className="cms-card">
        <div className="cms-card-head">
          <h2>Inbox</h2>
          <span className="cms-pill">{items.length} total</span>
        </div>
        {items.length === 0 ? (
          <div className="cms-empty">No bookings yet. New public form submissions will show up here.</div>
        ) : (
          <ul className="cms-list">
            {items.map((row) => (
              <li key={row.id}>
                <div>
                  <strong>{row.name}</strong>
                  <br />
                  <span className="cms-muted">
                    {row.service} · {row.mobile}
                    {row.area ? ` · ${row.area}` : ""}
                  </span>
                  {row.issue ? (
                    <>
                      <br />
                      <span className="cms-muted">{row.issue}</span>
                    </>
                  ) : null}
                </div>
                <div style={{ display: "grid", gap: 8, justifyItems: "end" }}>
                  <span
                    className={`cms-pill ${
                      row.status === "NEW" ? "warn" : row.status === "CANCELLED" ? "danger" : "ok"
                    }`}
                  >
                    {row.status}
                  </span>
                  <BookingActions id={row.id} status={row.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </article>
    </CmsShell>
  );
}
