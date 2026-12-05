"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const STATUS_OPTIONS = ["NEW", "CONFIRMED", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"];
const PAYMENT_OPTIONS = ["PENDING", "PAID", "REFUNDED"];

function formatWhen(value) {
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

export default function OrderDetailsPanel({ order: initial, orders = [] }) {
  const router = useRouter();
  const [order, setOrder] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  if (!order) {
    return (
      <article className="cms-card">
        <div className="cms-empty">
          <p style={{ margin: "0 0 12px" }}>Select an order to view details.</p>
          <div className="cms-actions" style={{ justifyContent: "center" }}>
            {orders.slice(0, 6).map((row) => (
              <Link key={row.id} className="cms-btn cms-btn-ghost" href={`/admin/orders/details?id=${row.id}`}>
                {row.orderNumber}
              </Link>
            ))}
          </div>
          <p style={{ marginTop: 16 }}>
            <Link className="cms-btn cms-btn-primary" href="/admin/orders">
              All orders
            </Link>
          </p>
        </div>
      </article>
    );
  }

  async function save() {
    setBusy(true);
    setError("");
    setMessage("");
    const response = await fetch("/api/cms/orders", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: order.id,
        status: order.status,
        paymentStatus: order.paymentStatus,
        notes: order.notes
      })
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Save failed");
      return;
    }
    setOrder(data.item);
    setMessage("Order updated");
    router.refresh();
  }

  return (
    <div className="cms-grid">
      <article className="cms-card">
        <div className="cms-card-head">
          <div>
            <p className="cms-kicker">Order</p>
            <h2 style={{ margin: "4px 0 0" }}>{order.orderNumber}</h2>
            <p className="cms-muted" style={{ margin: "8px 0 0" }}>
              Placed {formatWhen(order.createdAt)}
            </p>
          </div>
          <Link className="cms-btn cms-btn-ghost cms-btn-compact" href="/admin/orders">
            Back to list
          </Link>
        </div>

        <div className="cms-form-grid" style={{ marginTop: 16 }}>
          <label>
            <span>Status</span>
            <select value={order.status} onChange={(e) => setOrder((prev) => ({ ...prev, status: e.target.value }))}>
              {STATUS_OPTIONS.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Payment</span>
            <select
              value={order.paymentStatus}
              onChange={(e) => setOrder((prev) => ({ ...prev, paymentStatus: e.target.value }))}
            >
              {PAYMENT_OPTIONS.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
          <label className="cms-span-2">
            <span>Notes</span>
            <textarea rows={3} value={order.notes || ""} onChange={(e) => setOrder((prev) => ({ ...prev, notes: e.target.value }))} />
          </label>
        </div>

        {message ? <p className="cms-success">{message}</p> : null}
        {error ? <p className="cms-error">{error}</p> : null}

        <div className="cms-actions" style={{ justifyContent: "flex-start", marginTop: 16 }}>
          <button type="button" className="cms-btn cms-btn-primary" disabled={busy} onClick={save}>
            {busy ? "Saving…" : "Save changes"}
          </button>
        </div>
      </article>

      <article className="cms-card">
        <h2>Customer</h2>
        <ul className="cms-list">
          <li>
            <span>
              <strong>{order.customerName}</strong>
              <br />
              <span className="cms-muted">{order.customerPhone}</span>
              {order.customerEmail ? (
                <>
                  <br />
                  <span className="cms-muted">{order.customerEmail}</span>
                </>
              ) : null}
            </span>
          </li>
          {order.address ? (
            <li>
              <span className="cms-muted">{order.address}</span>
            </li>
          ) : null}
        </ul>

        <h2 style={{ marginTop: 20 }}>Items</h2>
        {(order.items || []).length === 0 ? (
          <div className="cms-empty">No line items.</div>
        ) : (
          <ul className="cms-list">
            {order.items.map((item, index) => (
              <li key={`${item.productId || item.name}-${index}`}>
                <span>
                  <strong>{item.name}</strong>
                  <br />
                  <span className="cms-muted">
                    {[item.sku, item.price, item.qty ? `Qty ${item.qty}` : null].filter(Boolean).join(" · ")}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
        <p style={{ marginTop: 16, fontWeight: 800 }}>Total: {order.totalAmount || "—"}</p>
      </article>
    </div>
  );
}
