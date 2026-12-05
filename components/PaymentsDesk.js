"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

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

export default function PaymentsDesk({ initialItems = [] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [busyId, setBusyId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => setItems(initialItems), [initialItems]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((item) =>
      [item.txnId, item.orderNumber, item.customerName, item.method, item.status].join(" ").toLowerCase().includes(needle)
    );
  }, [items, q]);

  async function setStatus(id, status) {
    setBusyId(id);
    setError("");
    const response = await fetch("/api/cms/payments", {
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
    setMessage(`Payment ${data.item.txnId} → ${data.item.status}`);
    router.refresh();
  }

  return (
    <div className="cms-blog-desk">
      <div className="cms-stat-row">
        <article className="cms-mini-stat">
          <span>Total</span>
          <strong>{items.length}</strong>
        </article>
        <article className="cms-mini-stat">
          <span>Success</span>
          <strong>{items.filter((row) => row.status === "SUCCESS").length}</strong>
        </article>
        <article className="cms-mini-stat">
          <span>Pending</span>
          <strong>{items.filter((row) => row.status === "PENDING").length}</strong>
        </article>
        <article className="cms-mini-stat">
          <span>Showing</span>
          <strong>{filtered.length}</strong>
        </article>
      </div>

      <article className="cms-card cms-card-flush">
        <div className="cms-table-toolbar">
          <p className="cms-muted" style={{ margin: 0, fontWeight: 700 }}>
            Transactions
          </p>
          <div className="cms-table-toolbar-right">
            <input type="search" placeholder="Search payments…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        {message ? <p className="cms-success cms-inline-note">{message}</p> : null}
        {error ? <p className="cms-error cms-inline-note">{error}</p> : null}
        <div className="cms-table-wrap cms-table-wrap-flush">
          <table className="cms-table">
            <thead>
              <tr>
                <th>Txn</th>
                <th>Order</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="cms-empty">No transactions yet.</div>
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.txnId}</strong>
                      <div className="cms-muted">{formatWhen(item.createdAt)}</div>
                    </td>
                    <td>{item.orderNumber || "—"}</td>
                    <td>
                      <strong>{item.customerName || "—"}</strong>
                      <div className="cms-muted">{item.customerPhone}</div>
                    </td>
                    <td>{item.amount}</td>
                    <td>{item.method}</td>
                    <td>
                      <span className={`cms-pill ${item.status === "SUCCESS" ? "ok" : item.status === "FAILED" ? "danger" : "warn"}`}>
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <div className="cms-table-actions">
                        {item.status !== "SUCCESS" ? (
                          <button
                            type="button"
                            className="cms-btn cms-btn-primary"
                            style={{ minHeight: 34, padding: "0 10px" }}
                            disabled={busyId === item.id}
                            onClick={() => setStatus(item.id, "SUCCESS")}
                          >
                            Mark paid
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </article>
    </div>
  );
}
