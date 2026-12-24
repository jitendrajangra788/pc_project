"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import CmsRowActions from "@/components/CmsRowActions";
import CmsStatusRow from "@/components/CmsStatusRow";
import { playNotifySound, unlockNotifySound } from "@/lib/notify-sound";

const STATUS_OPTIONS = ["NEW", "CONFIRMED", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"];
const PAYMENT_OPTIONS = ["PENDING", "PAID", "REFUNDED"];

function statusClass(status) {
  if (status === "NEW") return "warn";
  if (status === "CONFIRMED") return "info";
  if (status === "CANCELLED") return "danger";
  if (status === "DELIVERED") return "ok";
  return "muted";
}

function soundKindForOrderStatus(status) {
  const key = String(status || "").toUpperCase();
  if (key === "CONFIRMED") return "book";
  if (key === "DELIVERED") return "done";
  if (key === "CANCELLED") return "cancel";
  if (key === "PACKED" || key === "SHIPPED") return "assigned";
  return "info";
}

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
  } catch {
    return "";
  }
}

function formatWhenLong(value) {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    }).format(new Date(value));
  } catch {
    return "";
  }
}

export default function OrdersDesk({ initialItems = [], editId = "" }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [editing, setEditing] = useState(null);
  const [busyId, setBusyId] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [payFilter, setPayFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState(null);

  useEffect(() => setItems(initialItems), [initialItems]);

  useEffect(() => {
    setPage(1);
  }, [q, statusFilter, payFilter]);

  const PAGE_SIZE = 10;

  const parseMoney = (value) => {
    const num = Number(String(value ?? "").replace(/[^0-9.]/g, ""));
    return Number.isFinite(num) ? num : 0;
  };

  const money = (value) => `₹${parseMoney(value).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

  const orderTitle = (item) => {
    const first = (item.items || [])[0]?.name;
    if (first) {
      const extra = Math.max(0, (item.items?.length || 0) - 1);
      return extra > 0 ? `${first} +${extra} more` : first;
    }
    return "Shop order";
  };

  const payTone = (status) => {
    const key = String(status || "").toUpperCase();
    if (key === "PAID") return "ok";
    if (key === "REFUNDED") return "info";
    return "warn";
  };

  useEffect(() => {
    if (!editId) return;
    const item = initialItems.find((row) => row.id === editId);
    if (item) openEdit(item);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editId]);

  useEffect(() => {
    document.body.classList.toggle("cms-drawer-lock", Boolean(editing));
    return () => document.body.classList.remove("cms-drawer-lock");
  }, [editing]);

  const counts = useMemo(
    () => ({
      all: items.length,
      new: items.filter((row) => row.status === "NEW").length,
      confirmed: items.filter((row) => row.status === "CONFIRMED").length,
      packed: items.filter((row) => row.status === "PACKED").length,
      shipped: items.filter((row) => row.status === "SHIPPED").length,
      delivered: items.filter((row) => row.status === "DELIVERED").length,
      cancelled: items.filter((row) => row.status === "CANCELLED").length,
      paid: items.filter((row) => String(row.paymentStatus || "").toUpperCase() === "PAID").length,
      pendingPay: items.filter((row) => String(row.paymentStatus || "").toUpperCase() === "PENDING").length,
      refunded: items.filter((row) => String(row.paymentStatus || "").toUpperCase() === "REFUNDED").length,
      revenue: items
        .filter((row) => String(row.paymentStatus || "").toUpperCase() === "PAID")
        .reduce((sum, row) => sum + parseMoney(row.totalAmount), 0),
      pendingAmount: items
        .filter((row) => String(row.paymentStatus || "").toUpperCase() === "PENDING")
        .reduce((sum, row) => sum + parseMoney(row.totalAmount), 0)
    }),
    [items]
  );

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
      if (payFilter !== "ALL" && String(item.paymentStatus || "").toUpperCase() !== payFilter) return false;
      if (!needle) return true;
      const lines = (item.items || []).map((line) => line.name || "").join(" ");
      return [item.orderNumber, item.customerName, item.customerPhone, item.customerEmail, item.address, lines, item.status, item.paymentStatus]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [items, q, statusFilter, payFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const showFrom = filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const showTo = Math.min(safePage * PAGE_SIZE, filtered.length);
  const pageNumbers = [];
  for (let p = 1; p <= totalPages; p += 1) {
    if (p === 1 || p === totalPages || Math.abs(p - safePage) <= 1) pageNumbers.push(p);
    else if (pageNumbers[pageNumbers.length - 1] !== "...") pageNumbers.push("...");
  }

  function openEdit(item) {
    setEditing({ ...item, notes: item.notes || "" });
    setMessage("");
    setError("");
  }

  function closeEditor() {
    setEditing(null);
    setError("");
    if (editId) router.replace("/admin/orders");
  }

  async function setStatus(id, status) {
    setBusyId(id);
    setError("");
    setMessage("");
    await unlockNotifySound();
    const response = await fetch("/api/cms/orders", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status })
    });
    const data = await response.json();
    setBusyId("");
    if (!response.ok) {
      setError(data.error || "Update failed");
      return;
    }
    setItems((prev) => prev.map((row) => (row.id === data.item.id ? data.item : row)));
    if (editing?.id === data.item.id) setEditing((prev) => ({ ...prev, ...data.item }));
    setMessage(`Order ${data.item.orderNumber} → ${data.item.status}`);
    playNotifySound(soundKindForOrderStatus(data.item.status));
    if (String(data.item.status).toUpperCase() === "CONFIRMED") {
      const flash = {
        id: `order-${data.item.id}-${Date.now()}`,
        title: "Order confirmed",
        detail: `${data.item.orderNumber || "Order"} · ${data.item.customerName || "Customer"}`
      };
      setToast(flash);
      window.setTimeout(() => setToast((cur) => (cur?.id === flash.id ? null : cur)), 4500);
    }
    await reloadOrders();
    router.refresh();
  }

  async function reloadOrders() {
    try {
      const response = await fetch("/api/cms/orders", { headers: { Accept: "application/json" } });
      const data = await response.json();
      if (response.ok && Array.isArray(data.items)) setItems(data.items);
    } catch {
      /* keep local */
    }
  }

  async function saveOrder() {
    if (!editing?.id) return;
    setBusy(true);
    setError("");
    setMessage("");
    const response = await fetch("/api/cms/orders", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editing.id,
        status: editing.status,
        paymentStatus: editing.paymentStatus,
        notes: editing.notes
      })
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Save failed");
      return;
    }
    setItems((prev) => prev.map((row) => (row.id === data.item.id ? data.item : row)));
    setEditing({ ...data.item, notes: data.item.notes || "" });
    setMessage("Order updated");
    router.refresh();
  }

  async function remove(id) {
    if (!window.confirm("Delete this order?")) return;
    setBusyId(id);
    const response = await fetch(`/api/cms/orders?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = await response.json();
    setBusyId("");
    if (!response.ok) {
      setError(data.error || "Delete failed");
      return;
    }
    setItems((prev) => prev.filter((row) => row.id !== id));
    if (editing?.id === id) closeEditor();
    setMessage("Order deleted");
    await unlockNotifySound();
    playNotifySound("cancel");
    await reloadOrders();
    router.refresh();
  }

  return (
    <div className="cms-blog-desk">
      {toast ? (
        <div className="cms-toast is-ringing is-assigned" role="status">
          <span className="cms-toast-ico" aria-hidden="true">
            🔔
          </span>
          <div>
            <strong>{toast.title}</strong>
            <span>{toast.detail}</span>
          </div>
        </div>
      ) : null}
      {message && !editing ? <p className="cms-success cms-inline-note">{message}</p> : null}
      {error && !editing ? <p className="cms-error cms-inline-note">{error}</p> : null}

      <section className="bk-stats od-stats" aria-label="Order totals">
        <article className="bk-stat">
          <span>Total orders</span>
          <strong>{counts.all}</strong>
        </article>
        <article className={`bk-stat ${counts.new ? "is-hot" : ""}`}>
          <span>New</span>
          <strong>{counts.new}</strong>
        </article>
        <article className="bk-stat">
          <span>In progress</span>
          <strong>{counts.confirmed + counts.packed + counts.shipped}</strong>
        </article>
        <article className="bk-stat">
          <span>Delivered</span>
          <strong>{counts.delivered}</strong>
        </article>
        <article className="bk-stat is-paid-stat">
          <span>Collected</span>
          <strong>{money(counts.revenue)}</strong>
        </article>
        <article className="bk-stat is-pending-stat">
          <span>Pending payment</span>
          <strong>{counts.pendingAmount > 0 ? money(counts.pendingAmount) : counts.pendingPay}</strong>
        </article>
      </section>

      <article className="cms-card cms-card-flush">
        <div className="bk-card-head od-head">
          <div>
            <p className="cms-kicker">Shop</p>
            <h2>All Orders</h2>
          </div>
          <span className="od-head-note">Parts & accessories bought online</span>
        </div>

        <div className="od-toolbar">
          <div className="od-search">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              placeholder="Search order #, customer, phone or item…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Search orders"
            />
            {q ? (
              <button type="button" className="od-search-clear" onClick={() => setQ("")} aria-label="Clear search">
                ×
              </button>
            ) : null}
          </div>
          <button
            type="button"
            className="cms-btn cms-btn-ghost cms-btn-compact"
            onClick={() => {
              reloadOrders();
              router.refresh();
            }}
          >
            ↻ Refresh
          </button>
        </div>

        <div className="od-chip-row">
          <span className="od-chip-label">Status</span>
          <div className="cms-filter-chips" role="tablist" aria-label="Filter by order status">
            {[
              ["ALL", `All`, counts.all],
              ["NEW", "New", counts.new],
              ["CONFIRMED", "Confirmed", counts.confirmed],
              ["PACKED", "Packed", counts.packed],
              ["SHIPPED", "Shipped", counts.shipped],
              ["DELIVERED", "Delivered", counts.delivered],
              ["CANCELLED", "Cancelled", counts.cancelled]
            ].map(([value, label, count]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={statusFilter === value}
                className={`cms-chip${statusFilter === value ? " is-active" : ""}`}
                onClick={() => setStatusFilter(value)}
              >
                {label} ({count})
              </button>
            ))}
          </div>
        </div>

        <div className="od-chip-row">
          <span className="od-chip-label">Payment</span>
          <div className="od-paychips" role="tablist" aria-label="Filter by payment status">
            {[
              ["ALL", "All payments", counts.all, ""],
              ["PAID", "Paid", counts.paid, "is-paid"],
              ["PENDING", "Pending", counts.pendingPay, "is-pending"],
              ["REFUNDED", "Refunded", counts.refunded, "is-refunded"]
            ].map(([value, label, count, tone]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={payFilter === value}
                className={`bk-paychip ${tone} ${payFilter === value ? "is-on" : ""}`}
                onClick={() => setPayFilter(value)}
              >
                {tone ? <i aria-hidden="true" /> : null}
                {label}
                <span className="bk-paychip-count">{count}</span>
              </button>
            ))}
          </div>
        </div>

        {q || statusFilter !== "ALL" || payFilter !== "ALL" ? (
          <div className="od-active-row">
            <span>
              {filtered.length} result{filtered.length === 1 ? "" : "s"}
              {q ? <> for “<strong>{q}</strong>”</> : null}
            </span>
            <button
              type="button"
              className="od-clear-filters"
              onClick={() => {
                setQ("");
                setStatusFilter("ALL");
                setPayFilter("ALL");
              }}
            >
              Clear all filters
            </button>
          </div>
        ) : null}

        {message && !editing ? <p className="cms-success cms-inline-note">{message}</p> : null}
        {error && !editing ? <p className="cms-error cms-inline-note">{error}</p> : null}

        <div className="cms-table-wrap cms-table-wrap-flush">
          <table className="cms-table od-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="cms-empty od-empty">
                      <strong>No orders found</strong>
                      <span>
                        {items.length === 0
                          ? "Shop orders will appear here when a customer buys a part or accessory online."
                          : "Try a different search or clear the filters."}
                      </span>
                    </div>
                  </td>
                </tr>
              ) : (
                pageItems.map((item) => (
                  <tr key={item.id} className={editing?.id === item.id ? "is-selected" : undefined}>
                    <td>
                      <strong>{item.orderNumber}</strong>
                      <div className="cms-muted">{orderTitle(item)}</div>
                      <div className="cms-muted">{formatWhen(item.createdAt)}</div>
                    </td>
                    <td>
                      <strong>{item.customerName || "—"}</strong>
                      <div className="cms-muted">{item.customerPhone}</div>
                      {item.address ? <div className="cms-muted od-cell-sub">{item.address}</div> : null}
                    </td>
                    <td>
                      <strong>{item.items?.length || 0}</strong>
                      <span className="cms-muted"> item{(item.items?.length || 0) === 1 ? "" : "s"}</span>
                    </td>
                    <td>
                      <strong className="od-total">{item.totalAmount ? money(item.totalAmount) : "—"}</strong>
                    </td>
                    <td>
                      <span className={`cms-pill ${payTone(item.paymentStatus)}`}>
                        {item.paymentStatus === "PAID" ? "✓ Paid" : item.paymentStatus || "PENDING"}
                      </span>
                    </td>
                    <td>
                      <span className={`cms-pill ${statusClass(item.status)}`}>{item.status}</span>
                    </td>
                    <td>
                      <div className="cms-table-actions">
                        <CmsRowActions
                          disabled={busyId === item.id}
                          onView={() => openEdit(item)}
                          onEdit={() => openEdit(item)}
                          onDelete={() => remove(item.id)}
                          showConfirm={item.status === "NEW"}
                          confirmLabel="Confirm order"
                          onConfirm={() => setStatus(item.id, "CONFIRMED")}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {filtered.length > 0 ? (
          <nav className="bk-pagination" aria-label="Orders pagination">
            <p className="bk-page-info">
              Showing <strong>{showFrom}–{showTo}</strong> of <strong>{filtered.length}</strong>
            </p>
            <div className="bk-page-controls">
              <button
                type="button"
                className={`bk-page-btn ${safePage <= 1 ? "is-disabled" : ""}`}
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                ← Prev
              </button>
              {pageNumbers.map((num, idx) =>
                num === "..." ? (
                  <span key={`gap-${idx}`} className="bk-page-gap">
                    …
                  </span>
                ) : (
                  <button
                    key={num}
                    type="button"
                    className={`bk-page-num ${num === safePage ? "is-active" : ""}`}
                    aria-current={num === safePage ? "page" : undefined}
                    onClick={() => setPage(num)}
                  >
                    {num}
                  </button>
                )
              )}
              <button
                type="button"
                className={`bk-page-btn ${safePage >= totalPages ? "is-disabled" : ""}`}
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next →
              </button>
            </div>
          </nav>
        ) : null}
      </article>

      {editing ? (
        <>
          <button type="button" className="cms-drawer-scrim" aria-label="Close editor" onClick={closeEditor} />
          <aside className="cms-drawer" aria-label="Order editor">
            <div className="cms-drawer-head">
              <div>
                <p className="cms-kicker">Order</p>
                <h2>{editing.orderNumber}</h2>
              </div>
              <button type="button" className="cms-icon-btn" onClick={closeEditor} aria-label="Close">
                ×
              </button>
            </div>
            <div className="cms-drawer-body cms-form-grid">
              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Status</p>
                <p className="cms-form-hint">Placed {formatWhenLong(editing.createdAt)}</p>
                <CmsStatusRow
                  status={editing.status}
                  onStatusChange={(status) => setEditing((prev) => ({ ...prev, status }))}
                  options={STATUS_OPTIONS.map((value) => ({ value, label: value }))}
                  flags={[
                    {
                      key: "paid",
                      label: "Paid",
                      checked: editing.paymentStatus === "PAID",
                      onChange: (on) =>
                        setEditing((prev) => ({ ...prev, paymentStatus: on ? "PAID" : "PENDING" }))
                    },
                    {
                      key: "confirm",
                      label: "Confirmed",
                      checked: editing.status === "CONFIRMED" || editing.status === "PACKED" || editing.status === "SHIPPED" || editing.status === "DELIVERED",
                      onChange: (on) =>
                        setEditing((prev) => ({
                          ...prev,
                          status: on
                            ? prev.status === "NEW" || prev.status === "CANCELLED"
                              ? "CONFIRMED"
                              : prev.status
                            : "NEW"
                        }))
                    }
                  ]}
                />
                <label className="cms-field">
                  Payment status
                  <select
                    value={editing.paymentStatus}
                    onChange={(e) => setEditing((prev) => ({ ...prev, paymentStatus: e.target.value }))}
                  >
                    {PAYMENT_OPTIONS.map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="cms-field">
                  Notes
                  <textarea
                    rows={3}
                    value={editing.notes || ""}
                    onChange={(e) => setEditing((prev) => ({ ...prev, notes: e.target.value }))}
                  />
                </label>
              </div>

              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Customer</p>
                <strong>{editing.customerName}</strong>
                <span className="cms-muted">{editing.customerPhone}</span>
                {editing.customerEmail ? <span className="cms-muted">{editing.customerEmail}</span> : null}
                {editing.address ? <span className="cms-muted">{editing.address}</span> : null}
              </div>

              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Items · {editing.totalAmount || "—"}</p>
                {(editing.items || []).length === 0 ? (
                  <div className="cms-empty">No line items.</div>
                ) : (
                  (editing.items || []).map((item, index) => (
                    <div key={`${item.productId || item.name}-${index}`}>
                      <strong>{item.name}</strong>
                      <div className="cms-muted">
                        {[item.sku, item.price, item.qty ? `Qty ${item.qty}` : null].filter(Boolean).join(" · ")}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {message ? <p className="cms-success cms-span-2">{message}</p> : null}
              {error ? <p className="cms-error cms-span-2">{error}</p> : null}
            </div>
            <div className="cms-drawer-foot">
              <button type="button" className="cms-btn cms-btn-ghost" onClick={closeEditor}>
                Cancel
              </button>
              <button type="button" className="cms-btn cms-btn-primary" disabled={busy} onClick={saveOrder}>
                {busy ? "Saving…" : "Save changes"}
              </button>
            </div>
          </aside>
        </>
      ) : null}
    </div>
  );
}
