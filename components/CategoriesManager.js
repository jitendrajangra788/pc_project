"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import MediaPicker from "@/components/MediaPicker";

function blankCategory() {
  return {
    id: "",
    name: "",
    slug: "",
    imageUrl: "",
    pickerLabel: "",
    showInAll: true,
    sortOrder: 0,
    status: "DRAFT"
  };
}

export default function CategoriesManager({ initialItems = [] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [editing, setEditing] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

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
      body: JSON.stringify({
        ...editing,
        imageUrl: editing.imageUrl || null
      })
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
    if (!window.confirm("Delete this category? Linked services will keep working without it.")) return;
    setBusy(true);
    setError("");
    setMessage("");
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
    <div style={{ display: "grid", gap: 16 }}>
      <article className="cms-card">
        <div className="cms-media-toolbar">
          <p className="cms-muted" style={{ margin: 0, flex: 1 }}>
            Add a category with photo, publish it, and turn on Show in All. Link any service to this category in Services — names do not need to match.
          </p>
          <button type="button" className="cms-btn cms-btn-primary" onClick={startCreate}>
            Add category
          </button>
        </div>
        {message ? <p className="cms-success" style={{ marginTop: 12 }}>{message}</p> : null}
        {error ? <p className="cms-error" style={{ marginTop: 12 }}>{error}</p> : null}
      </article>

      <div className="cms-grid">
        <article className="cms-card">
          <h2>Categories</h2>
          {items.length === 0 ? (
            <div className="cms-empty">No categories yet.</div>
          ) : (
            <ul className="cms-list">
              {items.map((item) => (
                <li key={item.id} style={editing?.id === item.id ? { borderColor: "#7eabf3", background: "#eef5ff" } : undefined}>
                  <button type="button" className="cms-catalog-btn" onClick={() => startEdit(item)}>
                    <strong>{item.name}</strong>
                    <br />
                    <span className="cms-muted">
                      {item.slug}
                      {item._count?.services != null ? ` · ${item._count.services} services` : ""}
                    </span>
                  </button>
                  <div className="cms-actions">
                    <span className={`cms-pill ${item.status === "PUBLISHED" ? "ok" : "warn"}`}>{item.status}</span>
                    <button type="button" className="cms-btn cms-btn-ghost" style={{ minHeight: 34, padding: "0 10px" }} onClick={() => startEdit(item)}>
                      Edit
                    </button>
                    <button type="button" className="cms-btn cms-btn-danger" style={{ minHeight: 34, padding: "0 10px" }} disabled={busy} onClick={() => remove(item.id)}>
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className="cms-card">
          <h2>{editing?.id ? "Update category" : editing ? "Add category" : "Editor"}</h2>
          {!editing ? (
            <div className="cms-empty">Select a category to update, or add a new one.</div>
          ) : (
            <div style={{ display: "grid", gap: 4 }}>
              <label className="cms-field">
                Name
                <input value={editing.name} onChange={(event) => setEditing((prev) => ({ ...prev, name: event.target.value }))} />
              </label>
              <label className="cms-field">
                Slug
                <input
                  value={editing.slug || ""}
                  onChange={(event) => setEditing((prev) => ({ ...prev, slug: event.target.value }))}
                  placeholder="auto from name if blank"
                />
              </label>
              <label className="cms-field">
                Picker label
                <input
                  value={editing.pickerLabel || ""}
                  onChange={(event) => setEditing((prev) => ({ ...prev, pickerLabel: event.target.value }))}
                  placeholder="Short label in All services (optional)"
                />
              </label>
              <label className="cms-field">
                Image URL
                <input
                  value={editing.imageUrl || ""}
                  onChange={(event) => setEditing((prev) => ({ ...prev, imageUrl: event.target.value }))}
                />
              </label>
              <div className="cms-actions" style={{ marginBottom: 12 }}>
                <button type="button" className="cms-btn cms-btn-ghost" onClick={() => setPickerOpen(true)}>
                  Choose from library
                </button>
              </div>
              {editing.imageUrl ? (
                <img
                  src={editing.imageUrl}
                  alt=""
                  style={{ width: 96, height: 96, borderRadius: 14, objectFit: "cover", marginBottom: 12 }}
                />
              ) : null}
              <div className="cms-split-3">
                <label className="cms-field">
                  Sort
                  <input
                    type="number"
                    value={editing.sortOrder ?? 0}
                    onChange={(event) => setEditing((prev) => ({ ...prev, sortOrder: Number(event.target.value) || 0 }))}
                  />
                </label>
                <label className="cms-field">
                  Status
                  <select
                    value={editing.status || "DRAFT"}
                    onChange={(event) => setEditing((prev) => ({ ...prev, status: event.target.value }))}
                  >
                    <option value="DRAFT">DRAFT</option>
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                </label>
                <label className="cms-field">
                  Show in All
                  <select
                    value={editing.showInAll === false ? "no" : "yes"}
                    onChange={(event) =>
                      setEditing((prev) => ({ ...prev, showInAll: event.target.value === "yes" }))
                    }
                  >
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </label>
              </div>
              <div className="cms-actions">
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
            </div>
          )}
        </article>
      </div>

      <MediaPicker
        open={pickerOpen}
        title="Choose category image"
        onClose={() => setPickerOpen(false)}
        onSelect={(asset) => setEditing((prev) => (prev ? { ...prev, imageUrl: asset.url } : prev))}
      />
    </div>
  );
}
