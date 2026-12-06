"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

function blank() {
  return { id: "", name: "", slug: "", values: [], sortOrder: 0, status: "PUBLISHED" };
}

export default function AttributesManager({ initialItems = [] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [editing, setEditing] = useState(null);
  const [valuesText, setValuesText] = useState("");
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
      [item.name, item.slug, ...(item.values || []), item.status].join(" ").toLowerCase().includes(needle)
    );
  }, [items, q]);

  function startCreate() {
    setEditing({ ...blank(), sortOrder: (items[items.length - 1]?.sortOrder || 0) + 1 });
    setValuesText("");
    setMessage("");
    setError("");
  }

  function startEdit(item) {
    setEditing({ ...blank(), ...item });
    setValuesText((item.values || []).join("\n"));
    setMessage("");
    setError("");
  }

  async function save() {
    if (!editing?.name?.trim()) {
      setError("Name is required");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    const isNew = !editing.id;
    const payload = {
      ...editing,
      values: valuesText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
    };
    const response = await fetch("/api/cms/attributes", {
      method: isNew ? "POST" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Save failed");
      return;
    }
    setItems((prev) => {
      if (isNew) return [...prev, data.item].sort((a, b) => a.sortOrder - b.sortOrder);
      return prev.map((row) => (row.id === data.item.id ? data.item : row));
    });
    setEditing(data.item);
    setValuesText((data.item.values || []).join("\n"));
    setMessage(isNew ? "Attribute created" : "Attribute updated");
    router.refresh();
  }

  async function remove(id) {
    if (!window.confirm("Delete this attribute?")) return;
    setBusy(true);
    const response = await fetch(`/api/cms/attributes?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Delete failed");
      return;
    }
    setItems((prev) => prev.filter((row) => row.id !== id));
    if (editing?.id === id) setEditing(null);
    setMessage("Attribute deleted");
    router.refresh();
  }

  return (
    <div className="cms-blog-desk">
      <article className="cms-card cms-card-flush">
        <div className="cms-table-toolbar">
          <p className="cms-muted" style={{ margin: 0, fontWeight: 700 }}>
            {filtered.length} attribute{filtered.length === 1 ? "" : "s"}
          </p>
          <div className="cms-table-toolbar-right">
            <input type="search" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
            <button type="button" className="cms-btn cms-btn-primary" onClick={startCreate}>
              + Add attribute
            </button>
          </div>
        </div>
        {message ? <p className="cms-success cms-inline-note">{message}</p> : null}
        {error && !editing ? <p className="cms-error cms-inline-note">{error}</p> : null}
        <div className="cms-table-wrap cms-table-wrap-flush">
          <table className="cms-table">
            <thead>
              <tr>
                <th>Attribute</th>
                <th>Values</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4}>
                    <div className="cms-empty">No attributes yet.</div>
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className={editing?.id === item.id ? "is-selected" : undefined}>
                    <td>
                      <strong>{item.name}</strong>
                      <div className="cms-muted">/{item.slug}</div>
                    </td>
                    <td>{(item.values || []).join(", ") || "—"}</td>
                    <td>
                      <span className={`cms-pill ${item.status === "PUBLISHED" ? "ok" : "warn"}`}>{item.status}</span>
                    </td>
                    <td>
                      <div className="cms-table-actions">
                        <button type="button" className="cms-btn cms-btn-ghost" style={{ minHeight: 34, padding: "0 10px" }} onClick={() => startEdit(item)}>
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
          <button type="button" className="cms-drawer-scrim" aria-label="Close editor" onClick={() => setEditing(null)} />
          <aside className="cms-drawer" aria-label="Attribute editor">
            <div className="cms-drawer-head">
              <div>
                <p className="cms-kicker">{editing.id ? "Update" : "New"}</p>
                <h2>{editing.id ? "Edit attribute" : "Add attribute"}</h2>
              </div>
              <button type="button" className="cms-icon-btn" onClick={() => setEditing(null)} aria-label="Close">
                ×
              </button>
            </div>
            <div className="cms-drawer-body cms-form-grid">
              {error ? <p className="cms-error cms-span-2">{error}</p> : null}
              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Basics</p>
                <label className="cms-field">
                  Name
                  <input value={editing.name} onChange={(e) => setEditing((prev) => ({ ...prev, name: e.target.value }))} />
                </label>
                <div className="cms-split-3">
                  <label className="cms-field">
                    Slug
                    <input value={editing.slug} onChange={(e) => setEditing((prev) => ({ ...prev, slug: e.target.value }))} />
                  </label>
                  <label className="cms-field">
                    Status
                    <select value={editing.status} onChange={(e) => setEditing((prev) => ({ ...prev, status: e.target.value }))}>
                      <option value="PUBLISHED">Published</option>
                      <option value="DRAFT">Draft</option>
                    </select>
                  </label>
                  <span />
                </div>
                <label className="cms-field">
                  Values (one per line)
                  <textarea rows={6} value={valuesText} onChange={(e) => setValuesText(e.target.value)} placeholder={"8GB\n16GB\n32GB"} />
                </label>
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
