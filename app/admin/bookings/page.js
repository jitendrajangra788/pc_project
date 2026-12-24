import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CmsShell from "@/components/CmsShell";
import BookingActions from "@/components/BookingActions";
import BookingPaymentControl from "@/components/BookingPaymentControl";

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
  const payFilter = String(params?.pay || "all").toUpperCase();
  const searchQ = String(params?.q || "").trim();
  const searchLower = searchQ.toLowerCase();
  const [items, bookingPayments] = await Promise.all([
    prisma.booking.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.payment
      .findMany({
        where: { txnId: { startsWith: "BK-" } },
        select: { id: true, txnId: true, amount: true, method: true, status: true, notes: true }
      })
      .catch(() => [])
  ]);
  const paymentByBooking = new Map(
    bookingPayments.map((p) => [String(p.txnId || "").slice(3), p])
  );

  const counts = {
    all: items.length,
    new: items.filter((row) => row.status === "NEW").length,
    confirmed: items.filter((row) => row.status === "CONFIRMED").length,
    assigned: items.filter((row) => row.status === "ASSIGNED").length,
    done: items.filter((row) => row.status === "DONE").length,
    cancelled: items.filter((row) => row.status === "CANCELLED").length
  };

  const statusFiltered =
    filter === "NEW" ||
    filter === "CONFIRMED" ||
    filter === "ASSIGNED" ||
    filter === "DONE" ||
    filter === "CANCELLED"
      ? items.filter((row) => row.status === filter)
      : items;

  const payKeyOf = (row) => {
    const pStatus = String(paymentByBooking.get(row.id)?.status || "PENDING").toUpperCase();
    if (pStatus === "SUCCESS" || pStatus === "PAID") return "PAID";
    if (pStatus === "REFUNDED" || pStatus === "FAILED") return pStatus;
    return "PENDING";
  };

  const searched = statusFiltered.filter((row) => {
    if (!searchLower) return true;
    const hay = [row.name, row.mobile, row.service, row.device, row.area, row.issue, shortId(row.id)]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return hay.includes(searchLower);
  });

  const payCounts = { ALL: searched.length, PAID: 0, PENDING: 0, REFUNDED: 0, FAILED: 0 };
  let paidTotal = 0;
  for (const row of searched) {
    const key = payKeyOf(row);
    payCounts[key] += 1;
    if (key === "PAID") {
      paidTotal += Number(String(paymentByBooking.get(row.id)?.amount || "").replace(/[^0-9.]/g, "")) || 0;
    }
  }

  const visible =
    payFilter && payFilter !== "ALL" ? searched.filter((row) => payKeyOf(row) === payFilter) : searched;

  const payChips = [
    { key: "ALL", label: "All payments", tone: "" },
    { key: "PAID", label: "Paid", tone: "is-paid" },
    { key: "PENDING", label: "Pending", tone: "is-pending" },
    { key: "REFUNDED", label: "Refunded", tone: "is-refunded" },
    { key: "FAILED", label: "Failed", tone: "is-failed" }
  ];

  const PAGE_SIZE = 10;
  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const rawPage = Number.parseInt(String(params?.page || "1"), 10);
  const currentPage = Number.isFinite(rawPage)
    ? Math.min(Math.max(rawPage, 1), totalPages)
    : 1;
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const pageItems = visible.slice(startIndex, startIndex + PAGE_SIZE);
  const showFrom = visible.length === 0 ? 0 : startIndex + 1;
  const showTo = Math.min(startIndex + PAGE_SIZE, visible.length);

  const buildHref = ({ statusVal = filter, payVal = payFilter, qVal = searchQ, pageNum = 1 } = {}) => {
    const qs = new URLSearchParams();
    if (
      statusVal === "NEW" ||
      statusVal === "CONFIRMED" ||
      statusVal === "ASSIGNED" ||
      statusVal === "DONE" ||
      statusVal === "CANCELLED"
    ) {
      qs.set("status", statusVal);
    }
    if (payVal && payVal !== "ALL") qs.set("pay", payVal);
    if (qVal) qs.set("q", qVal);
    if (pageNum > 1) qs.set("page", String(pageNum));
    const q = qs.toString();
    return q ? `/admin/bookings?${q}` : "/admin/bookings";
  };

  const pageHref = (pageNum) => buildHref({ pageNum });

  const pageNumbers = [];
  for (let p = 1; p <= totalPages; p += 1) {
    if (p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1) {
      pageNumbers.push(p);
    } else if (pageNumbers[pageNumbers.length - 1] !== "...") {
      pageNumbers.push("...");
    }
  }

  const tabs = [
    { key: "all", label: "All", count: counts.all, href: buildHref({ statusVal: "all", pageNum: 1 }) },
    { key: "NEW", label: "New", count: counts.new, href: buildHref({ statusVal: "NEW", pageNum: 1 }) },
    { key: "CONFIRMED", label: "Confirmed", count: counts.confirmed, href: buildHref({ statusVal: "CONFIRMED", pageNum: 1 }) },
    { key: "ASSIGNED", label: "Assigned", count: counts.assigned, href: buildHref({ statusVal: "ASSIGNED", pageNum: 1 }) },
    { key: "DONE", label: "Completed", count: counts.done, href: buildHref({ statusVal: "DONE", pageNum: 1 }) },
    { key: "CANCELLED", label: "Cancelled", count: counts.cancelled, href: buildHref({ statusVal: "CANCELLED", pageNum: 1 }) }
  ];

  return (
    <CmsShell
      title="Service Bookings"
      lead="Live doorstep service bookings & orders from the website — call, map, record payment, and mark completed from here."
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
          <span>Completed</span>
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

        <div className="bk-toolbar">
          <form className="bk-search" method="get" action="/admin/bookings" role="search">
            {["NEW", "CONFIRMED", "ASSIGNED", "DONE", "CANCELLED"].includes(filter) ? (
              <input type="hidden" name="status" value={filter} />
            ) : null}
            {payFilter && payFilter !== "ALL" ? <input type="hidden" name="pay" value={payFilter} /> : null}
            <svg className="bk-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              name="q"
              defaultValue={searchQ}
              className="bk-search-input"
              placeholder="Search by name, phone, service, area or booking ID"
              aria-label="Search bookings"
            />
            {searchQ ? (
              <Link className="bk-search-clear" href={buildHref({ qVal: "", pageNum: 1 })} aria-label="Clear search">
                ×
              </Link>
            ) : null}
            <button type="submit" className="bk-search-btn">
              Search
            </button>
          </form>

          <div className="bk-paybar">
            <span className="bk-paybar-label">Payment</span>
            <div className="bk-paychips" role="tablist" aria-label="Filter by payment status">
              {payChips.map((chip) => {
                const on = (payFilter || "ALL") === chip.key;
                return (
                  <Link
                    key={chip.key}
                    href={buildHref({ payVal: chip.key, pageNum: 1 })}
                    className={`bk-paychip ${chip.tone} ${on ? "is-on" : ""}`}
                    role="tab"
                    aria-selected={on}
                  >
                    {chip.tone ? <i aria-hidden="true" /> : null}
                    {chip.label}
                    <span className="bk-paychip-count">{payCounts[chip.key]}</span>
                  </Link>
                );
              })}
            </div>
            <span className="bk-paybar-total">
              Collected <strong>₹{paidTotal.toLocaleString("en-IN")}</strong>
            </span>
          </div>

          {searchQ || (payFilter && payFilter !== "ALL") ? (
            <div className="bk-active-filters">
              <span>
                {visible.length} result{visible.length === 1 ? "" : "s"}
                {searchQ ? <> for “<strong>{searchQ}</strong>”</> : null}
              </span>
              <Link className="bk-filter-reset" href={buildHref({ payVal: "ALL", qVal: "", pageNum: 1 })}>
                Clear all filters
              </Link>
            </div>
          ) : null}
        </div>

        {visible.length === 0 ? (
          <div className="cms-empty bk-empty">
            {counts.all === 0
              ? "No bookings yet. When a customer taps Book now, the request appears here."
              : "No bookings in this filter."}
          </div>
        ) : (
          <ul className="bk-list">
            {pageItems.map((row) => {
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
                            <span className={`cms-pill ${statusClass(row.status)}`}>
                              {row.status === "DONE" ? "COMPLETED" : row.status}
                            </span>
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
                    <BookingPaymentControl
                      booking={{
                        id: row.id,
                        name: row.name,
                        service: row.service,
                        device: row.device,
                        issue: row.issue,
                        plan: row.plan
                      }}
                      initialPayment={paymentByBooking.get(row.id) || null}
                    />
                    <BookingActions id={row.id} status={row.status} compact />
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {visible.length > 0 ? (
          <nav className="bk-pagination" aria-label="Bookings pagination">
            <p className="bk-page-info">
              Showing <strong>{showFrom}–{showTo}</strong> of <strong>{visible.length}</strong>
            </p>
            <div className="bk-page-controls">
              {currentPage > 1 ? (
                <Link className="bk-page-btn" href={pageHref(currentPage - 1)}>
                  ← Prev
                </Link>
              ) : (
                <span className="bk-page-btn is-disabled" aria-disabled="true">
                  ← Prev
                </span>
              )}
              {pageNumbers.map((num, idx) =>
                num === "..." ? (
                  <span key={`gap-${idx}`} className="bk-page-gap">
                    …
                  </span>
                ) : (
                  <Link
                    key={num}
                    href={pageHref(num)}
                    className={`bk-page-num ${num === currentPage ? "is-active" : ""}`}
                    aria-current={num === currentPage ? "page" : undefined}
                  >
                    {num}
                  </Link>
                )
              )}
              {currentPage < totalPages ? (
                <Link className="bk-page-btn" href={pageHref(currentPage + 1)}>
                  Next →
                </Link>
              ) : (
                <span className="bk-page-btn is-disabled" aria-disabled="true">
                  Next →
                </span>
              )}
            </div>
          </nav>
        ) : null}
      </article>
    </CmsShell>
  );
}
