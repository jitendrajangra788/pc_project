"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import CmsImageField from "@/components/CmsImageField";

function blank() {
  return {
    id: "",
    title: "",
    imageUrl: "",
    imageAlt: "",
    href: "/book",
    placement: "home",
    sortOrder: 0,
    status: "PUBLISHED"
  };
}

export default function BannersManager({ initialItems = [] }) {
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
    return items.filter((item) => [item.title, item.placement, item.href, item.status].join(" ").toLowerCase().includes(needle));
  }, [items, q]);

  async function save() {
    if (!editing?.title?.trim()) {
      setError("Title is required");
      return;
    }
    setBusy(true);
    setError("");
    const isNew = !editing.id;
    const response = await fetch("/api/cms/banners", {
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
    setItems((prev) => {
      if (isNew) return [...prev, data.item].sort((a, b) => a.sortOrder - b.sortOrder);
      return prev.map((row) => (row.id === data.item.id ? data.item : row));
    });
    setEditing(data.item);
    setMessage(isNew ? "Banner created" : "Banner updated");
    router.refresh();
  }

  async function remove(id) {
    if (!window.confirm("Delete this banner?")) return;
    setBusy(true);
    const response = await fetch(`/api/cms/banners?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Delete failed");
      return;
    }
    setItems((prev) => prev.filter((row) => row.id !== id));
    if (editing?.id === id) setEditing(null);
    setMessage("Banner deleted");
    router.refresh();
  }

  return (
    <div className="cms-blog-desk">
      <article className="cms-card cms-card-flush">
        <div className="cms-table-toolbar">
          <p className="cms-muted" style={{ margin: 0, fontWeight: 700 }}>
            {filtered.length} banner{filtered.length === 1 ? "" : "s"}
          </p>
          <div className="cms-table-toolbar-right">
            <input type="search" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
            <button
              type="button"
              className="cms-btn cms-btn-primary"
              onClick={() => setEditing({ ...blank(), sortOrder: (items[items.length - 1]?.sortOrder || 0) + 1 })}
            >
              + Add banner
            </button>
          </div>
        </div>
        {message ? <p className="cms-success cms-inline-note">{message}</p> : null}
        {error && !editing ? <p className="cms-error cms-inline-note">{error}</p> : null}
        <div className="cms-table-wrap cms-table-wrap-flush">
          <table className="cms-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Title</th>
                <th>Placement</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <div className="cms-empty">No banners yet.</div>
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      {item.imageUrl ? <img className="cms-table-thumb cms-table-thumb-round" src={item.imageUrl} alt="" /> : <span className="cms-table-thumb cms-table-thumb-round" />}
                    </td>
                    <td>
                      <strong>{item.title}</strong>
                      <div className="cms-muted">{item.href || "—"}</div>
                    </td>
                    <td>{item.placement}</td>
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
          <aside className="cms-drawer" aria-label="Banner editor">
            <div className="cms-drawer-head">
              <div>
                <p className="cms-kicker">{editing.id ? "Update" : "New"}</p>
                <h2>{editing.id ? "Edit banner" : "Add banner"}</h2>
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
                  Title
                  <input value={editing.title} onChange={(e) => setEditing((prev) => ({ ...prev, title: e.target.value }))} />
                </label>
                <label className="cms-field">
                  Link
                  <input value={editing.href || ""} onChange={(e) => setEditing((prev) => ({ ...prev, href: e.target.value }))} />
                </label>
                <div className="cms-split-3">
                  <label className="cms-field">
                    Placement
                    <select value={editing.placement} onChange={(e) => setEditing((prev) => ({ ...prev, placement: e.target.value }))}>
                      <option value="home">Home</option>
                      <option value="services">Services</option>
                      <option value="blog">Blog</option>
                    </select>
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
              </div>
              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Media</p>
                <CmsImageField
                  label="Banner image"
                  value={editing.imageUrl || ""}
                  hideUrl
                  hideEmpty={!editing.imageUrl}
                  onChange={(url) => setEditing((prev) => ({ ...prev, imageUrl: url }))}
                  showAlt
                  altValue={editing.imageAlt || ""}
                  onAltChange={(alt) => setEditing((prev) => ({ ...prev, imageAlt: alt }))}
                  pickerTitle="Choose banner image"
                />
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
