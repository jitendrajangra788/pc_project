"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CmsImageField from "@/components/CmsImageField";
import CmsStatusRow from "@/components/CmsStatusRow";

/**
 * Tier 2 — Categories (Screen, Battery, Heating…)
 * Needs: parent service, name, tile image, sort, status
 * Does NOT need: price, duration, gallery, package editor (those live on Sub Services)
 */
function blankCategory(serviceId = "") {
  return {
    id: "",
    serviceId,
    name: "",
    slug: "",
    imageUrl: "",
    gallery: [],
    description: "",
    price: "",
    duration: "",
    features: [],
    packages: [],
    sortOrder: 0,
    status: "PUBLISHED",
    seoTitle: "",
    seoDescription: "",
    h1: "",
    h2: "",
    h3: "",
    canonicalUrl: "",
    noIndex: false,
    schemaJson: ""
  };
}

export default function SubServicesDesk({
  initialItems = [],
  services = [],
  defaultServiceId = "",
  openCreate = false,
  editId = ""
}) {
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
    if (openCreate) {
      startCreate();
      return;
    }
    if (editId) {
      const item = initialItems.find((row) => row.id === editId);
      if (item) startEdit(item);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openCreate, editId]);

  useEffect(() => {
    document.body.classList.toggle("cms-drawer-lock", Boolean(editing));
    return () => document.body.classList.remove("cms-drawer-lock");
  }, [editing]);

  function closeEditor() {
    setEditing(null);
    setError("");
    if (openCreate || editId) router.replace("/admin/sub-services");
  }

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((item) =>
      [item.name, item.slug, item.service?.name, item.status].join(" ").toLowerCase().includes(needle)
    );
  }, [items, q]);

  function startCreate() {
    setEditing(blankCategory(defaultServiceId));
    setMessage("");
    setError("");
  }

  function startEdit(item) {
    setEditing({
      ...blankCategory(),
      ...item,
      gallery: Array.isArray(item.gallery) ? item.gallery : [],
      packages: Array.isArray(item.packages) ? item.packages : [],
      features: Array.isArray(item.features) ? item.features : []
    });
    setMessage("");
    setError("");
  }

  async function save() {
    if (!editing?.name?.trim()) {
      setError("Category name is required");
      return;
    }
    if (!editing.serviceId) {
      setError("Parent service is required");
      return;
    }
    if (!editing.imageUrl) {
      setError("Category tile image is required");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    const isNew = !editing.id;
    // Preserve nested Sub Services; do not edit price/packages here.
    const payload = {
      ...editing,
      price: "",
      duration: "",
      features: Array.isArray(editing.features) ? editing.features : [],
      gallery: Array.isArray(editing.gallery) ? editing.gallery : [],
      packages: Array.isArray(editing.packages) ? editing.packages : []
    };
    const response = await fetch("/api/cms/sub-services", {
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
      if (isNew) return [data.item, ...prev];
      return prev.map((row) => (row.id === data.item.id ? data.item : row));
    });
    setEditing({ ...blankCategory(), ...data.item });
    setMessage(isNew ? "Category created" : "Category updated");
    router.refresh();
  }

  async function remove(id) {
    if (!window.confirm("Delete this category?")) return;
    setBusy(true);
    setError("");
    const response = await fetch(`/api/cms/sub-services?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Delete failed");
      return;
    }
    setItems((prev) => prev.filter((row) => row.id !== id));
    if (editing?.id === id) closeEditor();
    setMessage("Category deleted");
    router.refresh();
  }

  const packageCount = Array.isArray(editing?.packages) ? editing.packages.length : 0;

  return (
    <div className="cms-blog-desk">
      <article className="cms-card cms-card-flush">
        <div className="cms-table-toolbar">
          <p className="cms-muted" style={{ margin: 0, fontWeight: 700 }}>
            {filtered.length} categor{filtered.length === 1 ? "y" : "ies"}
          </p>
          <div className="cms-table-toolbar-right">
            <input type="search" placeholder="Search Screen, Battery…" value={q} onChange={(e) => setQ(e.target.value)} />
            <button type="button" className="cms-btn cms-btn-primary" onClick={startCreate}>
              + Add Category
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
                <th>Parent service</th>
                <th>Sub services</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="cms-empty">
                      <p style={{ margin: "0 0 12px" }}>
                        Add categories like Screen / Battery. Price Sub Services page pe add hogi.
                      </p>
                      <button type="button" className="cms-btn cms-btn-primary" onClick={startCreate}>
                        + Add Category
                      </button>
                    </div>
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
                    <td>{item.service?.name || "—"}</td>
                    <td>
                      <span className={`cms-pill ${(item.packages || []).length ? "ok" : "warn"}`}>
                        {(item.packages || []).length} pkg
                      </span>
                    </td>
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
          <button type="button" className="cms-drawer-scrim" aria-label="Close editor" onClick={closeEditor} />
          <aside className="cms-drawer" aria-label="Category editor">
            <div className="cms-drawer-head">
              <div>
                <p className="cms-kicker">{editing.id ? "Tier 2 · Category" : "New · Category"}</p>
                <h2>{editing.id ? "Edit category" : "Add category"}</h2>
              </div>
              <button type="button" className="cms-icon-btn" onClick={closeEditor} aria-label="Close">
                ×
              </button>
            </div>
            <div className="cms-drawer-body cms-form-grid">
              {error ? <p className="cms-error cms-span-2">{error}</p> : null}
              {message ? <p className="cms-success cms-span-2">{message}</p> : null}

              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Basics</p>
                <label className="cms-field">
                  Parent service
                  <select value={editing.serviceId || ""} onChange={(e) => setEditing((p) => ({ ...p, serviceId: e.target.value }))}>
                    <option value="">Select service</option>
                    {services.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="cms-field">
                  Category name
                  <input value={editing.name} onChange={(e) => setEditing((p) => ({ ...p, name: e.target.value }))} placeholder="e.g. Screen" />
                </label>
                <label className="cms-field">
                  Slug
                  <input value={editing.slug || ""} onChange={(e) => setEditing((p) => ({ ...p, slug: e.target.value }))} placeholder="auto from name if empty" />
                </label>
                <label className="cms-field">
                  Short note (optional)
                  <textarea
                    rows={2}
                    value={editing.description || ""}
                    onChange={(e) => setEditing((p) => ({ ...p, description: e.target.value }))}
                    placeholder="Internal / fallback note — not the booking price"
                  />
                </label>
              </div>

              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Tile image</p>
                <p className="cms-muted" style={{ marginTop: 0 }}>
                  Booking flow me Screen / Battery tile isi image se dikhti hai.
                </p>
                <CmsImageField
                  label="Category image"
                  value={editing.imageUrl}
                  hideUrl
                  hideEmpty={!editing.imageUrl}
                  onChange={(url) => setEditing((p) => ({ ...p, imageUrl: url }))}
                  pickerTitle="Choose category tile image"
                />
              </div>

              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Status</p>
                <label className="cms-field">
                  Sort order
                  <input
                    type="number"
                    value={editing.sortOrder ?? 0}
                    onChange={(e) => setEditing((p) => ({ ...p, sortOrder: Number(e.target.value) || 0 }))}
                  />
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
                    }
                  ]}
                />
              </div>

              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Sub Services</p>
                <p className="cms-muted" style={{ marginTop: 0 }}>
                  Price, duration, badge, SEO — sab <strong>Sub Services</strong> desk pe. Category pe price nahi.
                </p>
                <p style={{ margin: "0 0 12px", fontWeight: 700 }}>
                  {packageCount} sub service{packageCount === 1 ? "" : "s"} linked
                </p>
                <Link className="cms-btn cms-btn-primary" href="/admin/packages">
                  Open Sub Services
                </Link>
              </div>
            </div>
            <div className="cms-drawer-foot">
              <button type="button" className="cms-btn cms-btn-primary" disabled={busy} onClick={save}>
                {busy ? "Saving…" : editing.id ? "Update category" : "Create category"}
              </button>
              <button type="button" className="cms-btn cms-btn-ghost" onClick={closeEditor}>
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
