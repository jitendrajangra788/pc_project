"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

function blank() {
  return { id: "", customerName: "", rating: 5, comment: "", about: "", status: "PUBLISHED" };
}

export default function ReviewsManager({ initialItems = [] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => setItems(initialItems), [initialItems]);
  useEffect(() => {
    document.body.classList.toggle("cms-drawer-lock", Boolean(editing));
    return () => document.body.classList.remove("cms-drawer-lock");
  }, [editing]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((item) =>
      [item.customerName, item.comment, item.about, item.status].join(" ").toLowerCase().includes(needle)
    );
  }, [items, q]);

  async function save() {
    if (!editing?.customerName?.trim() || !editing?.comment?.trim()) {
      setError("Name and comment are required");
      return;
    }
    setBusy(true);
    setError("");
    const isNew = !editing.id;
    const response = await fetch("/api/cms/reviews", {
      method: isNew ? "POST" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing)
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Save failed");
      return;
    }
    setItems((prev) => (isNew ? [data.item, ...prev] : prev.map((row) => (row.id === data.item.id ? data.item : row))));
    setEditing(data.item);
    setMessage(isNew ? "Review created" : "Review updated");
    router.refresh();
  }

  async function remove(id) {
    if (!window.confirm("Delete this review?")) return;
    setBusy(true);
    const response = await fetch(`/api/cms/reviews?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Delete failed");
      return;
    }
    setItems((prev) => prev.filter((row) => row.id !== id));
    if (editing?.id === id) setEditing(null);
    setMessage("Review deleted");
    router.refresh();
  }

  return (
    <div className="cms-blog-desk">
      <article className="cms-card cms-card-flush">
        <div className="cms-table-toolbar">
          <p className="cms-muted" style={{ margin: 0, fontWeight: 700 }}>
            {filtered.length} review{filtered.length === 1 ? "" : "s"}
          </p>
          <div className="cms-table-toolbar-right">
            <input type="search" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
            <button type="button" className="cms-btn cms-btn-primary" onClick={() => setEditing(blank())}>
              + Add review
            </button>
          </div>
        </div>
        {message ? <p className="cms-success cms-inline-note">{message}</p> : null}
        {error && !editing ? <p className="cms-error cms-inline-note">{error}</p> : null}
        <div className="cms-table-wrap cms-table-wrap-flush">
          <table className="cms-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Rating</th>
                <th>About</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <div className="cms-empty">No reviews yet.</div>
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.customerName}</strong>
                      <div className="cms-muted">{item.comment.slice(0, 80)}{item.comment.length > 80 ? "…" : ""}</div>
                    </td>
                    <td>{item.rating}/5</td>
                    <td>{item.about || "—"}</td>
                    <td>
                      <span className={`cms-pill ${item.status === "PUBLISHED" ? "ok" : "warn"}`}>{item.status}</span>
                    </td>
                    <td>
                      <div className="cms-table-actions">
                        <button type="button" className="cms-btn cms-btn-ghost" style={{ minHeight: 34, padding: "0 10px" }} onClick={() => setEditing(item)}>
                          Edit
                        </button>
                        <button type="button" className="cms-btn cms-btn-danger" style={{ minHeight: 34, padding: "0 10px" }} disabled={busy} onClick={() => remove(item.id)}>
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
          <button type="button" className="cms-drawer-scrim" aria-label="Close" onClick={() => setEditing(null)} />
          <aside className="cms-drawer" aria-label="Review editor">
            <div className="cms-drawer-head">
              <div>
                <p className="cms-kicker">{editing.id ? "Update" : "New"}</p>
                <h2>{editing.id ? "Edit review" : "Add review"}</h2>
              </div>
              <button type="button" className="cms-icon-btn" onClick={() => setEditing(null)} aria-label="Close">
                ×
              </button>
            </div>
            <div className="cms-drawer-body cms-form-grid">
              {error ? <p className="cms-error cms-span-2">{error}</p> : null}
              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Review</p>
                <label className="cms-field">
                  Customer
                  <input value={editing.customerName} onChange={(e) => setEditing((prev) => ({ ...prev, customerName: e.target.value }))} />
                </label>
                <label className="cms-field">
                  Comment
                  <textarea rows={4} value={editing.comment} onChange={(e) => setEditing((prev) => ({ ...prev, comment: e.target.value }))} />
                </label>
                <div className="cms-split-3">
                  <label className="cms-field">
                    Rating
                    <select value={editing.rating} onChange={(e) => setEditing((prev) => ({ ...prev, rating: Number(e.target.value) }))}>
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="cms-field">
                    About
                    <input value={editing.about || ""} onChange={(e) => setEditing((prev) => ({ ...prev, about: e.target.value }))} />
                  </label>
                  <label className="cms-field">
                    Status
                    <select value={editing.status} onChange={(e) => setEditing((prev) => ({ ...prev, status: e.target.value }))}>
                      <option value="PUBLISHED">Published</option>
                      <option value="DRAFT">Draft</option>
                    </select>
                  </label>
                </div>
              </div>
            </div>
            <div className="cms-drawer-foot">
              <button type="button" className="cms-btn cms-btn-ghost" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button type="button" className="cms-btn cms-btn-primary" disabled={busy} onClick={save}>
                {busy ? "Saving…" : "Save"}
              </button>
            </div>
          </aside>
        </>
      ) : null}
    </div>
  );
}
