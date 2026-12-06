"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

function blank() {
  return { id: "", fromPath: "", toPath: "", statusCode: 301, enabled: true, note: "" };
}

export default function RedirectsManager({ initialItems = [] }) {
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
      [item.fromPath, item.toPath, item.note, item.statusCode].join(" ").toLowerCase().includes(needle)
    );
  }, [items, q]);

  async function save() {
    if (!editing?.fromPath?.trim() || !editing?.toPath?.trim()) {
      setError("Old URL and New URL are required");
      return;
    }
    setBusy(true);
    setError("");
    const isNew = !editing.id;
    const response = await fetch("/api/cms/redirects", {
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
    setMessage(isNew ? "Redirect created" : "Redirect updated");
    router.refresh();
  }

  async function remove(id) {
    if (!window.confirm("Delete this redirect?")) return;
    setBusy(true);
    const response = await fetch(`/api/cms/redirects?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Delete failed");
      return;
    }
    setItems((prev) => prev.filter((row) => row.id !== id));
    if (editing?.id === id) setEditing(null);
    setMessage("Redirect deleted");
    router.refresh();
  }

  return (
    <div className="cms-blog-desk">
      <article className="cms-card cms-card-flush">
        <div className="cms-table-toolbar">
          <p className="cms-muted" style={{ margin: 0, fontWeight: 700 }}>
            {filtered.length} redirect{filtered.length === 1 ? "" : "s"}
          </p>
          <div className="cms-table-toolbar-right">
            <input type="search" placeholder="Search redirects…" value={q} onChange={(e) => setQ(e.target.value)} />
            <button type="button" className="cms-btn cms-btn-primary" onClick={() => setEditing(blank())}>
              + Add redirect
            </button>
          </div>
        </div>
        {message && !editing ? <p className="cms-success cms-inline-note">{message}</p> : null}
        {error && !editing ? <p className="cms-error cms-inline-note">{error}</p> : null}
        <div className="cms-table-wrap cms-table-wrap-flush">
          <table className="cms-table">
            <thead>
              <tr>
                <th>Old URL</th>
                <th>New URL</th>
                <th>Type</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <div className="cms-empty">No redirects yet. Add WordPress legacy paths here.</div>
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.fromPath}</strong>
                      {item.note ? <div className="cms-muted">{item.note}</div> : null}
                    </td>
                    <td>{item.toPath}</td>
                    <td>{item.statusCode}</td>
                    <td>
                      <span className={`cms-pill ${item.enabled ? "ok" : "warn"}`}>{item.enabled ? "ON" : "OFF"}</span>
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
          <aside className="cms-drawer" aria-label="Redirect editor">
            <div className="cms-drawer-head">
              <div>
                <p className="cms-kicker">{editing.id ? "Update" : "New"}</p>
                <h2>{editing.id ? "Edit redirect" : "Add redirect"}</h2>
              </div>
              <button type="button" className="cms-icon-btn" onClick={() => setEditing(null)} aria-label="Close">
                ×
              </button>
            </div>
            <div className="cms-drawer-body cms-form-grid">
              {error ? <p className="cms-error cms-span-2">{error}</p> : null}
              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Redirect</p>
                <label className="cms-field">
                  Old URL
                  <input
                    value={editing.fromPath}
                    onChange={(e) => setEditing((prev) => ({ ...prev, fromPath: e.target.value }))}
                    placeholder="/old-wordpress-page or https://skypc.in/old"
                  />
                </label>
                <label className="cms-field">
                  New URL
                  <input
                    value={editing.toPath}
                    onChange={(e) => setEditing((prev) => ({ ...prev, toPath: e.target.value }))}
                    placeholder="/services or /blog/new-slug"
                  />
                </label>
                <div className="cms-split-3">
                  <label className="cms-field">
                    Type
                    <select
                      value={editing.statusCode}
                      onChange={(e) => setEditing((prev) => ({ ...prev, statusCode: Number(e.target.value) || 301 }))}
                    >
                      <option value={301}>301 Permanent</option>
                      <option value={302}>302 Temporary</option>
                    </select>
                  </label>
                  <label className="cms-check-row">
                    <input
                      type="checkbox"
                      checked={editing.enabled !== false}
                      onChange={(e) => setEditing((prev) => ({ ...prev, enabled: e.target.checked }))}
                    />
                    Enabled
                  </label>
                  <span />
                </div>
                <label className="cms-field">
                  Note
                  <input
                    value={editing.note || ""}
                    onChange={(e) => setEditing((prev) => ({ ...prev, note: e.target.value }))}
                    placeholder="Optional — e.g. WP post ID 123"
                  />
                </label>
              </div>
            </div>
            <div className="cms-drawer-foot">
              <button type="button" className="cms-btn cms-btn-ghost" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button type="button" className="cms-btn cms-btn-primary" disabled={busy} onClick={save}>
                {busy ? "Saving…" : "Save redirect"}
              </button>
            </div>
          </aside>
        </>
      ) : null}
    </div>
  );
}
