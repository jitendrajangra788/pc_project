"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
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
  const [toast, setToast] = useState(null);

  useEffect(() => setItems(initialItems), [initialItems]);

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
      delivered: items.filter((row) => row.status === "DELIVERED").length
    }),
    [items]
  );

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
      if (!needle) return true;
      return [item.orderNumber, item.customerName, item.customerPhone, item.status, item.paymentStatus]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [items, q, statusFilter]);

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
    router.refresh();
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
      <div className="cms-stat-row">
        <article className="cms-mini-stat">
          <span>Total</span>
          <strong>{counts.all}</strong>
        </article>
        <article className="cms-mini-stat">
          <span>New</span>
          <strong>{counts.new}</strong>
        </article>
        <article className="cms-mini-stat">
          <span>Confirmed</span>
          <strong>{counts.confirmed}</strong>
        </article>
        <article className="cms-mini-stat">
          <span>Delivered</span>
          <strong>{counts.delivered}</strong>
        </article>
      </div>

      <article className="cms-card cms-card-flush">
        <div className="cms-table-toolbar">
          <div className="cms-filter-chips">
            {[
              ["ALL", `All (${counts.all})`],
              ["NEW", `New (${counts.new})`],
              ["CONFIRMED", "Confirmed"],
              ["DELIVERED", `Delivered (${counts.delivered})`]
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={`cms-chip${statusFilter === value ? " is-active" : ""}`}
                onClick={() => setStatusFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="cms-table-toolbar-right">
            <input type="search" placeholder="Search orders…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        {message && !editing ? <p className="cms-success cms-inline-note">{message}</p> : null}
        {error && !editing ? <p className="cms-error cms-inline-note">{error}</p> : null}

        <div className="cms-table-wrap cms-table-wrap-flush">
          <table className="cms-table">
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
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="cms-empty">No orders found.</div>
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className={editing?.id === item.id ? "is-selected" : undefined}>
                    <td>
                      <strong>{item.orderNumber}</strong>
                      <div className="cms-muted">{formatWhen(item.createdAt)}</div>
                    </td>
                    <td>
                      <strong>{item.customerName}</strong>
                      <div className="cms-muted">{item.customerPhone}</div>
                    </td>
                    <td>{item.items?.length || 0}</td>
                    <td>{item.totalAmount || "—"}</td>
                    <td>
                      <span className={`cms-pill ${item.paymentStatus === "PAID" ? "ok" : "warn"}`}>{item.paymentStatus}</span>
                    </td>
                    <td>
                      <span className={`cms-pill ${statusClass(item.status)}`}>{item.status}</span>
                    </td>
                    <td>
                      <div className="cms-table-actions">
                        <button
                          type="button"
                          className="cms-btn cms-btn-ghost"
                          style={{ minHeight: 34, padding: "0 10px" }}
                          onClick={() => openEdit(item)}
                        >
                          Edit
                        </button>
                        {item.status === "NEW" ? (
                          <button
                            type="button"
                            className="cms-btn cms-btn-primary"
                            style={{ minHeight: 34, padding: "0 10px" }}
                            disabled={busyId === item.id}
                            onClick={() => setStatus(item.id, "CONFIRMED")}
                          >
                            Confirm
                          </button>
                        ) : null}
                        <button
                          type="button"
                          className="cms-btn cms-btn-danger"
                          style={{ minHeight: 34, padding: "0 10px" }}
                          disabled={busyId === item.id}
                          onClick={() => remove(item.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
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
