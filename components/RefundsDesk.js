"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function RefundsDesk({ initialItems = [] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [busyId, setBusyId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => setItems(initialItems), [initialItems]);

  async function setStatus(id, status) {
    setBusyId(id);
    setError("");
    const response = await fetch("/api/cms/refunds", {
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
    setMessage(`Refund → ${data.item.status}`);
    router.refresh();
  }

  return (
    <div className="cms-blog-desk">
      <article className="cms-card cms-card-flush">
        <div className="cms-table-toolbar">
          <p className="cms-muted" style={{ margin: 0, fontWeight: 700 }}>
            {items.length} refund{items.length === 1 ? "" : "s"}
          </p>
        </div>
        {message ? <p className="cms-success cms-inline-note">{message}</p> : null}
        {error ? <p className="cms-error cms-inline-note">{error}</p> : null}
        <div className="cms-table-wrap cms-table-wrap-flush">
          <table className="cms-table">
            <thead>
              <tr>
                <th>Payment</th>
                <th>Amount</th>
                <th>Reason</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <div className="cms-empty">No refunds yet.</div>
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.txnId || item.paymentId}</strong>
                    </td>
                    <td>{item.amount}</td>
                    <td>{item.reason || "—"}</td>
                    <td>
                      <span className={`cms-pill ${item.status === "PROCESSED" ? "ok" : item.status === "REJECTED" ? "danger" : "warn"}`}>
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <div className="cms-table-actions">
                        {item.status === "PENDING" ? (
                          <>
                            <button
                              type="button"
                              className="cms-btn cms-btn-primary"
                              style={{ minHeight: 34, padding: "0 10px" }}
                              disabled={busyId === item.id}
                              onClick={() => setStatus(item.id, "PROCESSED")}
                            >
                              Process
                            </button>
                            <button
                              type="button"
                              className="cms-btn cms-btn-danger"
                              style={{ minHeight: 34, padding: "0 10px" }}
                              disabled={busyId === item.id}
                              onClick={() => setStatus(item.id, "REJECTED")}
                            >
                              Reject
                            </button>
                          </>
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
