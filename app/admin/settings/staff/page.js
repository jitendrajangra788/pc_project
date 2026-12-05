import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CmsShell from "@/components/CmsShell";

export const metadata = {
  title: "Staff & Roles | SKYPC CMS",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminStaffPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const items = await prisma.adminUser.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true
    }
  });

  return (
    <CmsShell
      title="Staff & Roles"
      lead="CMS login accounts. Owner can manage content and bookings."
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost" href="/admin/settings">
            Settings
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
            {items.length} staff account{items.length === 1 ? "" : "s"}
          </p>
        </div>
        <div className="cms-table-wrap cms-table-wrap-flush">
          <table className="cms-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={3}>
                    <div className="cms-empty">No staff accounts found.</div>
                  </td>
                </tr>
              ) : (
                items.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <strong>{row.name || "—"}</strong>
                    </td>
                    <td>{row.email}</td>
                    <td>
                      <span className="cms-pill ok">{row.role}</span>
                    </td>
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
