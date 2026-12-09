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

export const dynamic = "force-dynamic";

function formatWhen(value) {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    }).format(new Date(value));
  } catch (error) {
    return "";
  }
}

function shortId(id) {
  return String(id || "").slice(-8).toUpperCase();
}

function statusClass(status) {
  if (status === "NEW") return "warn";
  if (status === "CONFIRMED" || status === "ASSIGNED") return "info";
  if (status === "CANCELLED") return "danger";
  return "ok";
}

export default async function AdminBookingsPage({ searchParams }) {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const params = await searchParams;
  const filter = String(params?.status || "all").toUpperCase();
  const items = await prisma.booking.findMany({ orderBy: { createdAt: "desc" } });

  const counts = {
    all: items.length,
    new: items.filter((row) => row.status === "NEW").length,
    confirmed: items.filter((row) => row.status === "CONFIRMED").length,
    assigned: items.filter((row) => row.status === "ASSIGNED").length,
    done: items.filter((row) => row.status === "DONE").length,
    cancelled: items.filter((row) => row.status === "CANCELLED").length
  };

  const visible =
    filter === "NEW" ||
    filter === "CONFIRMED" ||
    filter === "ASSIGNED" ||
    filter === "DONE" ||
    filter === "CANCELLED"
      ? items.filter((row) => row.status === filter)
      : items;

  const tabs = [
    { key: "all", label: "All", count: counts.all, href: "/admin/bookings" },
    { key: "NEW", label: "New", count: counts.new, href: "/admin/bookings?status=NEW" },
    { key: "CONFIRMED", label: "Confirmed", count: counts.confirmed, href: "/admin/bookings?status=CONFIRMED" },
    { key: "ASSIGNED", label: "Assigned", count: counts.assigned, href: "/admin/bookings?status=ASSIGNED" },
    { key: "DONE", label: "Done", count: counts.done, href: "/admin/bookings?status=DONE" },
    { key: "CANCELLED", label: "Cancelled", count: counts.cancelled, href: "/admin/bookings?status=CANCELLED" }
  ];

  return (
    <CmsShell
      title="Service Enquiries"
      lead="Live doorstep service requests from the website — call, map, and mark done from here."
      alerts={{ bookings: counts.new }}
      actions={
        <>
          <Link className="cms-btn cms-btn-ghost cms-btn-compact" href="/admin/bookings">
            Refresh
          </Link>
          <Link className="cms-btn cms-btn-ghost cms-btn-compact" href="/admin">
            Dashboard
          </Link>
        </>
      }
    >
      <section className="bk-stats" aria-label="Booking totals">
        <article className={`bk-stat ${counts.new ? "is-hot" : ""}`}>
          <span>New</span>
          <strong>{counts.new}</strong>
        </article>
        <article className="bk-stat">
          <span>Confirmed</span>
          <strong>{counts.confirmed}</strong>
        </article>
        <article className="bk-stat">
          <span>Assigned</span>
          <strong>{counts.assigned}</strong>
        </article>
        <article className="bk-stat">
          <span>Done</span>
          <strong>{counts.done}</strong>
        </article>
        <article className="bk-stat">
          <span>Cancelled</span>
          <strong>{counts.cancelled}</strong>
        </article>
        <article className="bk-stat">
          <span>Total</span>
          <strong>{counts.all}</strong>
        </article>
      </section>

      <article className="cms-card bk-inbox">
        <div className="cms-card-head bk-inbox-head">
          <div>
            <p className="cms-kicker">Operations</p>
            <h2>Booking inbox</h2>
          </div>
          <div className="bk-tabs" role="tablist" aria-label="Filter bookings">
            {tabs.map((tab) => {
              const isOn =
                tab.key === "all"
                  ? filter !== "NEW" &&
                    filter !== "CONFIRMED" &&
                    filter !== "ASSIGNED" &&
                    filter !== "DONE" &&
                    filter !== "CANCELLED"
                  : filter === tab.key;
              return (
                <Link
                  key={tab.key}
                  href={tab.href}
                  className={`bk-tab ${isOn ? "is-active" : ""}`}
                  role="tab"
                  aria-selected={isOn}
                >
                  {tab.label}
                  <span className="bk-tab-count">{tab.count}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="cms-empty bk-empty">
            {counts.all === 0
              ? "No bookings yet. When a customer taps Book now, the request appears here."
              : "No bookings in this filter."}
          </div>
        ) : (
          <ul className="bk-list">
            {visible.map((row) => {
              const phone = String(row.mobile || "").replace(/\D/g, "").slice(-10);
              const maps =
                row.latitude != null && row.longitude != null
                  ? `https://www.google.com/maps/search/?api=1&query=${row.latitude},${row.longitude}`
                  : "";
              const isNew = row.status === "NEW";
              return (
                <li key={row.id} className={`bk-card ${isNew ? "is-new" : ""}`}>
                  <div className="bk-card-main">
                    <div className="bk-card-top">
                      <div className="bk-identity">
                        <span className="bk-avatar" aria-hidden="true">
                          {(row.name || "?").trim().charAt(0).toUpperCase()}
                        </span>
                        <div>
                          <div className="bk-name-row">
                            <strong>{row.name}</strong>
                            <span className={`cms-pill ${statusClass(row.status)}`}>{row.status}</span>
                          </div>
                          <div className="bk-service">
                            {[row.service, row.device].filter(Boolean).join(" · ")}
                            {row.plan ? <span className="bk-plan">{row.plan}</span> : null}
                          </div>
                        </div>
                      </div>
                      <time className="bk-time" dateTime={new Date(row.createdAt).toISOString()}>
                        {formatWhen(row.createdAt)}
                      </time>
                    </div>

                    {row.issue ? <div className="bk-issue">{row.issue}</div> : null}

                    <div className="bk-meta">
                      {phone ? (
                        <a className="bk-chip" href={`tel:+91${phone}`}>
                          <span className="bk-chip-label">Phone</span>
                          +91 {phone}
                        </a>
                      ) : null}
                      {row.area ? (
                        <span className="bk-chip" title={row.area}>
                          <span className="bk-chip-label">Area</span>
                          <span className="bk-chip-text">{row.area}</span>
                        </span>
                      ) : null}
                      {maps ? (
                        <a className="bk-chip bk-chip-link" href={maps} target="_blank" rel="noopener noreferrer">
                          Open map
                        </a>
                      ) : null}
                      <span className="bk-chip bk-chip-id">ID {shortId(row.id)}</span>
                    </div>
                  </div>

                  <div className="bk-card-actions">
                    {phone ? (
                      <a className="bk-btn bk-btn-call" href={`tel:+91${phone}`}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                        </svg>
                        <span>Call</span>
                      </a>
                    ) : null}
                    <BookingActions id={row.id} status={row.status} compact />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </article>
    </CmsShell>
  );
}
