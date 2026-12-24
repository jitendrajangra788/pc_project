"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import CmsImageField from "@/components/CmsImageField";
import CmsRowActions from "@/components/CmsRowActions";
import CmsStatusRow from "@/components/CmsStatusRow";
import { withAutoSlug } from "@/lib/slug";

function blankCategory() {
  return {
    id: "",
    name: "",
    slug: "",
    imageUrl: "",
    pickerLabel: "",
    showInAll: true,
    sortOrder: 0,
    status: "PUBLISHED"
  };
}

export default function CategoriesManager({ initialItems = [] }) {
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
      [item.name, item.slug, item.pickerLabel, item.status].join(" ").toLowerCase().includes(needle)
    );
  }, [items, q]);

  function startCreate() {
    setEditing({
      ...blankCategory(),
      sortOrder: (items[items.length - 1]?.sortOrder || 0) + 1
    });
    setMessage("");
    setError("");
  }

  function startEdit(item) {
    setEditing({ ...item, imageUrl: item.imageUrl || "" });
    setMessage("");
    setError("");
  }

  async function save() {
    if (!editing?.name?.trim()) {
      setError("Category name is required");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    const isNew = !editing.id;
    const response = await fetch("/api/cms/categories", {
      method: isNew ? "POST" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...editing, imageUrl: editing.imageUrl || null })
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
    setMessage(isNew ? "Category created" : "Category updated");
    router.refresh();
  }

  async function remove(id) {
    if (!window.confirm("Delete this category?")) return;
    setBusy(true);
    setError("");
    const response = await fetch(`/api/cms/categories?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Delete failed");
      return;
    }
    setItems((prev) => prev.filter((row) => row.id !== id));
    if (editing?.id === id) setEditing(null);
    setMessage("Category deleted");
    router.refresh();
  }

  return (
    <div className="cms-blog-desk">
      <article className="cms-card cms-card-flush">
        <div className="cms-table-toolbar">
          <p className="cms-muted" style={{ margin: 0, fontWeight: 700 }}>
            {filtered.length} categor{filtered.length === 1 ? "y" : "ies"}
          </p>
          <div className="cms-table-toolbar-right">
            <input type="search" placeholder="Search categories…" value={q} onChange={(e) => setQ(e.target.value)} />
            <button type="button" className="cms-btn cms-btn-primary" onClick={startCreate}>
              + Add category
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
                <th>Category</th>
                <th>Services</th>
                <th>All picker</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="cms-empty">No categories yet.</div>
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className={editing?.id === item.id ? "is-selected" : undefined}>
                    <td>
                      {item.imageUrl ? (
                        <img className="cms-table-thumb cms-table-thumb-round" src={item.imageUrl} alt="" />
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
                    <td>{item._count?.services ?? "—"}</td>
                    <td>
                      <span className={`cms-pill ${item.showInAll !== false ? "ok" : "muted"}`}>
                        {item.showInAll !== false ? "Yes" : "No"}
                      </span>
                    </td>
                    <td>
                      <span className={`cms-pill ${item.status === "PUBLISHED" ? "ok" : "warn"}`}>{item.status}</span>
                    </td>
                    <td>
                      <div className="cms-table-actions">
                        <CmsRowActions
                          disabled={busy}
                          onEdit={() => startEdit(item)}
                          onDelete={() => remove(item.id)}
                        />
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
          <aside className="cms-drawer" aria-label="Category editor">
            <div className="cms-drawer-head">
              <div>
                <p className="cms-kicker">{editing.id ? "Update" : "New"}</p>
                <h2>{editing.id ? "Edit category" : "Add category"}</h2>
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
                    onChange={(e) => {
                      const nextName = e.target.value;
                      setEditing((p) => {
                        const next = withAutoSlug(p, nextName);
                        const syncLabel = !String(p.pickerLabel || "").trim() || p.pickerLabel === p.name;
                        return syncLabel ? { ...next, pickerLabel: nextName } : next;
                      });
                    }}
                  />
                </label>
                <label className="cms-field">
                  Slug
                  <input value={editing.slug || ""} onChange={(e) => setEditing((p) => ({ ...p, slug: e.target.value }))} placeholder="Auto-filled from name" />
                </label>
                <label className="cms-field">
                  Picker label
                  <input value={editing.pickerLabel || ""} onChange={(e) => setEditing((p) => ({ ...p, pickerLabel: e.target.value }))} />
                </label>
              </div>
              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Media</p>
                <CmsImageField
                  label="Category image"
                  value={editing.imageUrl}
                  hideUrl
                  hideEmpty={!editing.imageUrl}
                  onChange={(url) => setEditing((p) => ({ ...p, imageUrl: url }))}
                  pickerTitle="Choose category image"
                />
              </div>
              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Status</p>
                <label className="cms-field">
                  Sort
                  <input type="number" value={editing.sortOrder ?? 0} onChange={(e) => setEditing((p) => ({ ...p, sortOrder: Number(e.target.value) || 0 }))} />
                </label>
                <CmsStatusRow
                  status={editing.status || "DRAFT"}
                  onStatusChange={(status) => setEditing((p) => ({ ...p, status }))}
                  flags={[
                    {
                      key: "active",
                      label: "Active",
                      checked: String(editing.status || "").toUpperCase() === "PUBLISHED",
                      onChange: (on) => setEditing((p) => ({ ...p, status: on ? "PUBLISHED" : "DRAFT" }))
                    },
                    {
                      key: "showInAll",
                      label: "Homepage",
                      checked: editing.showInAll !== false,
                      onChange: (showInAll) => setEditing((p) => ({ ...p, showInAll }))
                    }
                  ]}
                />
              </div>
            </div>
            <div className="cms-drawer-foot">
              <button type="button" className="cms-btn cms-btn-primary" disabled={busy} onClick={save}>
                {busy ? "Saving…" : editing.id ? "Update" : "Create"}
              </button>
              <button type="button" className="cms-btn cms-btn-ghost" onClick={() => setEditing(null)}>
                Cancel
              </button>
              {editing.id ? (
                <button type="button" className="cms-btn cms-btn-danger" disabled={busy} onClick={() => remove(editing.id)}>
                  Delete
                </button>
              ) : null}
            </div>
          </aside>
        </>
      ) : null}
    </div>
  );
}
