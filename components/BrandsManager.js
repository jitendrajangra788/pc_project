"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import CmsImageField from "@/components/CmsImageField";
import CmsStatusRow from "@/components/CmsStatusRow";

function blankBrand() {
  return {
    id: "",
    name: "",
    slug: "",
    logoUrl: "",
    group: "general",
    sortOrder: 0,
    status: "PUBLISHED"
  };
}

export default function BrandsManager({ initialItems = [] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  useEffect(() => {
    document.body.classList.toggle("cms-drawer-lock", Boolean(editing));
    return () => document.body.classList.remove("cms-drawer-lock");
  }, [editing]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((item) =>
      [item.name, item.slug, item.group, item.status].join(" ").toLowerCase().includes(needle)
    );
  }, [items, q]);

  function startCreate() {
    setEditing({
      ...blankBrand(),
      sortOrder: (items[items.length - 1]?.sortOrder || 0) + 1
    });
    setMessage("");
    setError("");
  }

  function startEdit(item) {
    setEditing({ ...blankBrand(), ...item, logoUrl: item.logoUrl || "" });
    setMessage("");
    setError("");
  }

  async function save() {
    if (!editing?.name?.trim()) {
      setError("Brand name is required");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    const isNew = !editing.id;
    const response = await fetch("/api/cms/brands", {
      method: isNew ? "POST" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...editing, logoUrl: editing.logoUrl || null })
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Save failed");
      return;
    }
    setItems((prev) => {
      if (isNew) return [...prev, data.item].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
      return prev.map((row) => (row.id === data.item.id ? data.item : row));
    });
    setEditing({ ...blankBrand(), ...data.item });
    setMessage(isNew ? "Brand created" : "Brand updated");
    router.refresh();
  }

  async function remove(id) {
    if (!window.confirm("Delete this brand?")) return;
    setBusy(true);
    setError("");
    const response = await fetch(`/api/cms/brands?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Delete failed");
      return;
    }
    setItems((prev) => prev.filter((row) => row.id !== id));
    if (editing?.id === id) setEditing(null);
    setMessage("Brand deleted");
    router.refresh();
  }

  return (
    <div className="cms-blog-desk">
      <article className="cms-card cms-card-flush">
        <div className="cms-table-toolbar">
          <p className="cms-muted" style={{ margin: 0, fontWeight: 700 }}>
            {filtered.length} brand{filtered.length === 1 ? "" : "s"}
          </p>
          <div className="cms-table-toolbar-right">
            <input type="search" placeholder="Search brands…" value={q} onChange={(e) => setQ(e.target.value)} />
            <button type="button" className="cms-btn cms-btn-primary" onClick={startCreate}>
              + Add brand
            </button>
          </div>
        </div>
        {message ? <p className="cms-success cms-inline-note">{message}</p> : null}
        {error && !editing ? <p className="cms-error cms-inline-note">{error}</p> : null}

        <div className="cms-table-wrap cms-table-wrap-flush">
          <table className="cms-table">
            <thead>
              <tr>
                <th>Logo</th>
                <th>Brand</th>
                <th>Group</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <div className="cms-empty">No brands yet.</div>
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className={editing?.id === item.id ? "is-selected" : undefined}>
                    <td>
                      {item.logoUrl ? (
                        <img className="cms-table-thumb cms-table-thumb-round" src={item.logoUrl} alt="" />
                      ) : (
                        <span className="cms-table-thumb cms-table-thumb-round" />
                      )}
                    </td>
                    <td>
                      <div className="cms-table-product">
                        <div>
                          <strong>{item.name}</strong>
                          <span>/{item.slug}</span>
                        </div>
                      </div>
                    </td>
                    <td>{item.group || "general"}</td>
                    <td>
                      <span className={`cms-pill ${item.status === "PUBLISHED" ? "ok" : "warn"}`}>{item.status}</span>
                    </td>
                    <td>
                      <div className="cms-table-actions">
                        <button
                          type="button"
                          className="cms-btn cms-btn-ghost"
                          style={{ minHeight: 34, padding: "0 10px" }}
                          onClick={() => startEdit(item)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="cms-btn cms-btn-danger"
                          style={{ minHeight: 34, padding: "0 10px" }}
                          disabled={busy}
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
          <button type="button" className="cms-drawer-scrim" aria-label="Close editor" onClick={() => setEditing(null)} />
          <aside className="cms-drawer" aria-label="Brand editor">
            <div className="cms-drawer-head">
              <div>
                <p className="cms-kicker">{editing.id ? "Update" : "New"}</p>
                <h2>{editing.id ? "Edit brand" : "Add brand"}</h2>
              </div>
              <button type="button" className="cms-icon-btn" onClick={() => setEditing(null)} aria-label="Close">
                ×
              </button>
            </div>
            <div className="cms-drawer-body cms-form-grid">
              {error ? <p className="cms-error cms-span-2">{error}</p> : null}
              {message ? <p className="cms-success cms-span-2">{message}</p> : null}
              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Basics</p>
                <label className="cms-field">
                  Name
                  <input
                    value={editing.name}
                    onChange={(e) => setEditing((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="HP"
                  />
                </label>
                <label className="cms-field">
                  Slug
                  <input
                    value={editing.slug}
                    onChange={(e) => setEditing((prev) => ({ ...prev, slug: e.target.value }))}
                    placeholder="hp"
                  />
                </label>
                <div className="cms-split-3">
                  <label className="cms-field">
                    Group
                    <select value={editing.group || "general"} onChange={(e) => setEditing((prev) => ({ ...prev, group: e.target.value }))}>
                      <option value="laptop">Laptop</option>
                      <option value="desktop">Desktop</option>
                      <option value="printer">Printer</option>
                      <option value="general">General</option>
                    </select>
                  </label>
                  <label className="cms-field">
                    Sort order
                    <input
                      type="number"
                      value={editing.sortOrder}
                      onChange={(e) => setEditing((prev) => ({ ...prev, sortOrder: Number(e.target.value) || 0 }))}
                    />
                  </label>
                </div>
                <CmsStatusRow
                  status={editing.status || "DRAFT"}
                  onStatusChange={(status) => setEditing((prev) => ({ ...prev, status }))}
                  flags={[
                    {
                      key: "active",
                      label: "Active",
                      checked: String(editing.status || "").toUpperCase() === "PUBLISHED",
                      onChange: (on) => setEditing((prev) => ({ ...prev, status: on ? "PUBLISHED" : "DRAFT" }))
                    }
                  ]}
                />
              </div>
              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Media</p>
                <CmsImageField
                  label="Logo"
                  value={editing.logoUrl || ""}
                  hideUrl
                  hideEmpty={!editing.logoUrl}
                  onChange={(url) => setEditing((prev) => ({ ...prev, logoUrl: url }))}
                />
              </div>
            </div>
            <div className="cms-drawer-foot">
              <button type="button" className="cms-btn cms-btn-ghost" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button type="button" className="cms-btn cms-btn-primary" disabled={busy} onClick={save}>
                {busy ? "Saving…" : "Save brand"}
              </button>
            </div>
          </aside>
        </>
      ) : null}
    </div>
  );
}
