"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import MediaPicker from "@/components/MediaPicker";

function blankService() {
  return {
    id: "",
    name: "",
    slug: "",
    shortDescription: "",
    fullDescription: "",
    imageUrl: "",
    features: [],
    available: true,
    status: "DRAFT",
    sortOrder: 0,
    categoryId: ""
  };
}

export default function ServicesManager({ initialItems = [], categories = [] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [editing, setEditing] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((item) =>
      [item.name, item.shortDescription, item.slug, item.status].join(" ").toLowerCase().includes(needle)
    );
  }, [items, q]);

  function startCreate() {
    setEditing({
      ...blankService(),
      sortOrder: (items[items.length - 1]?.sortOrder || 0) + 1
    });
    setMessage("");
    setError("");
  }

  function startEdit(item) {
    setEditing({
      ...item,
      features: Array.isArray(item.features) ? item.features : [],
      featuresText: undefined,
      categoryId: item.categoryId || ""
    });
    setMessage("");
    setError("");
  }

  async function save() {
    if (!editing?.name?.trim()) {
      setError("Service name is required");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    const payload = {
      ...editing,
      features: String(editing.featuresText ?? editing.features.join("\n"))
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      categoryId: editing.categoryId || null,
      imageUrl: editing.imageUrl || null
    };
    delete payload.featuresText;
    delete payload.category;

    const isNew = !editing.id;
    const response = await fetch("/api/cms/services", {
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
      if (isNew) return [...prev, data.item].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
      return prev.map((row) => (row.id === data.item.id ? data.item : row));
    });
    setEditing(data.item);
    setMessage(isNew ? "Service created" : "Service saved");
    router.refresh();
  }

  async function remove(id) {
    if (!window.confirm("Delete this service?")) return;
    setBusy(true);
    setError("");
    setMessage("");
    const response = await fetch(`/api/cms/services?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Delete failed");
      return;
    }
    setItems((prev) => prev.filter((row) => row.id !== id));
    if (editing?.id === id) setEditing(null);
    setMessage("Service deleted");
    router.refresh();
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <article className="cms-card">
        <div className="cms-media-toolbar">
          <input
            type="search"
            placeholder="Search services…"
            value={q}
            onChange={(event) => setQ(event.target.value)}
          />
          <button type="button" className="cms-btn cms-btn-primary" onClick={startCreate}>
            Add service
          </button>
        </div>
        <p className="cms-muted" style={{ margin: "10px 0 0" }}>
          Published + available services appear on the public homepage and `/services` page.
        </p>
        {message ? <p className="cms-success" style={{ marginTop: 12 }}>{message}</p> : null}
        {error ? <p className="cms-error" style={{ marginTop: 12 }}>{error}</p> : null}
      </article>

      <div className="cms-grid">
        <article className="cms-card">
          <h2>Catalogue</h2>
          <ul className="cms-list">
            {filtered.map((item) => (
              <li key={item.id} style={editing?.id === item.id ? { borderColor: "#7eabf3", background: "#eef5ff" } : undefined}>
                <button
                  type="button"
                  className={`cms-catalog-btn${editing?.id === item.id ? " is-selected" : ""}`}
                  onClick={() => startEdit(item)}
                >
                  <strong>{item.name}</strong>
                  <br />
                  <span className="cms-muted">{item.shortDescription || item.slug}</span>
                </button>
                <div className="cms-actions">
                  <span className={`cms-pill ${item.status === "PUBLISHED" ? "ok" : "warn"}`}>
                    {item.status}
                  </span>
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
        </article>

        <article className="cms-card">
          <h2>{editing?.id ? "Edit service" : editing ? "New service" : "Select a service"}</h2>
          {!editing ? (
            <div className="cms-empty">Choose a service from the list, or add a new one.</div>
          ) : (
            <div style={{ display: "grid", gap: 4 }}>
              <label className="cms-field">
                Name
                <input
                  value={editing.name}
                  onChange={(event) => setEditing((prev) => ({ ...prev, name: event.target.value }))}
                />
              </label>
              <label className="cms-field">
                Short description
                <input
                  value={editing.shortDescription || ""}
                  onChange={(event) => setEditing((prev) => ({ ...prev, shortDescription: event.target.value }))}
                />
              </label>
              <label className="cms-field">
                Full description
                <textarea
                  rows={3}
                  value={editing.fullDescription || ""}
                  onChange={(event) => setEditing((prev) => ({ ...prev, fullDescription: event.target.value }))}
                />
              </label>
              <label className="cms-field">
                Features (one per line)
                <textarea
                  rows={5}
                  value={editing.featuresText ?? (editing.features || []).join("\n")}
                  onChange={(event) => setEditing((prev) => ({ ...prev, featuresText: event.target.value }))}
                />
              </label>
              <label className="cms-field">
                Image URL
                <input
                  value={editing.imageUrl || ""}
                  onChange={(event) => setEditing((prev) => ({ ...prev, imageUrl: event.target.value }))}
                  placeholder="/images/… or /uploads/…"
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
                  style={{ width: "100%", maxWidth: 220, borderRadius: 12, objectFit: "cover", marginBottom: 12 }}
                />
              ) : null}
              <label className="cms-field">
                Category
                <select
                  value={editing.categoryId || ""}
                  onChange={(event) => setEditing((prev) => ({ ...prev, categoryId: event.target.value }))}
                >
                  <option value="">No category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
              <div className="cms-split-3">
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
                  Sort
                  <input
                    type="number"
                    value={editing.sortOrder ?? 0}
                    onChange={(event) =>
                      setEditing((prev) => ({ ...prev, sortOrder: Number(event.target.value) || 0 }))
                    }
                  />
                </label>
                <label className="cms-field">
                  Available
                  <select
                    value={editing.available === false ? "no" : "yes"}
                    onChange={(event) =>
                      setEditing((prev) => ({ ...prev, available: event.target.value === "yes" }))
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
        title="Choose service image"
        onClose={() => setPickerOpen(false)}
        onSelect={(asset) => setEditing((prev) => (prev ? { ...prev, imageUrl: asset.url } : prev))}
      />
    </div>
  );
}