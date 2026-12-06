"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import CmsImageField from "@/components/CmsImageField";
import CmsSeoFields from "@/components/CmsSeoFields";
import CmsStatusRow from "@/components/CmsStatusRow";

function blankSubService(serviceId = "") {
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
    sortOrder: 0,
    status: "PUBLISHED",
    seoTitle: "",
    seoDescription: ""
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
  const [featuresText, setFeaturesText] = useState("");
  const [galleryUrls, setGalleryUrls] = useState([]);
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
    setEditing(blankSubService(defaultServiceId));
    setFeaturesText("");
    setGalleryUrls([]);
    setMessage("");
    setError("");
  }

  function startEdit(item) {
    setEditing({
      ...blankSubService(),
      ...item,
      gallery: Array.isArray(item.gallery) ? item.gallery : []
    });
    setFeaturesText((item.features || []).join("\n"));
    setGalleryUrls(Array.isArray(item.gallery) ? item.gallery : []);
    setMessage("");
    setError("");
  }

  async function save() {
    if (!editing?.name?.trim()) {
      setError("Sub category name is required");
      return;
    }
    if (!editing.serviceId) {
      setError("Parent service is required");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    const isNew = !editing.id;
    const payload = {
      ...editing,
      features: featuresText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      gallery: galleryUrls.filter(Boolean)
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
    setEditing({ ...blankSubService(), ...data.item });
    setFeaturesText((data.item.features || []).join("\n"));
    setGalleryUrls(data.item.gallery || []);
    setMessage(isNew ? "Sub category created" : "Sub category updated");
    router.refresh();
  }

  async function remove(id) {
    if (!window.confirm("Delete this Sub category?")) return;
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
    setMessage("Sub category deleted");
    router.refresh();
  }

  return (
    <div className="cms-blog-desk">
      <article className="cms-card cms-card-flush">
        <div className="cms-table-toolbar">
          <p className="cms-muted" style={{ margin: 0, fontWeight: 700 }}>
            {filtered.length} sub categor{filtered.length === 1 ? "y" : "ies"}
          </p>
          <div className="cms-table-toolbar-right">
            <input type="search" placeholder="Search sub categories…" value={q} onChange={(e) => setQ(e.target.value)} />
            <button type="button" className="cms-btn cms-btn-primary" onClick={startCreate}>
              + Add Sub Category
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
                <th>Sub category</th>
                <th>Parent</th>
                <th>Price</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="cms-empty">
                      <p style={{ margin: "0 0 12px" }}>No sub categories yet. Add the first option under a parent service.</p>
                      <button type="button" className="cms-btn cms-btn-primary" onClick={startCreate}>
                        + Add Sub Category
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
                    <td>{item.price || "—"}</td>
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
          <aside className="cms-drawer" aria-label="Sub category editor">
            <div className="cms-drawer-head">
              <div>
                <p className="cms-kicker">{editing.id ? "Update" : "New"}</p>
                <h2>{editing.id ? "Edit sub category" : "Add sub category"}</h2>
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
                  Name
                  <input value={editing.name} onChange={(e) => setEditing((p) => ({ ...p, name: e.target.value }))} />
                </label>
                <label className="cms-field">
                  Slug
                  <input value={editing.slug || ""} onChange={(e) => setEditing((p) => ({ ...p, slug: e.target.value }))} />
                </label>
                <label className="cms-field">
                  Description
                  <textarea rows={4} value={editing.description || ""} onChange={(e) => setEditing((p) => ({ ...p, description: e.target.value }))} />
                </label>
              </div>
              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Media</p>
                <CmsImageField
                  label="Main image"
                  value={editing.imageUrl}
                  hideUrl
                  hideEmpty={!editing.imageUrl}
                  onChange={(url) => setEditing((p) => ({ ...p, imageUrl: url }))}
                  pickerTitle="Choose Sub category image"
                />
                <CmsImageField
                  label="Add to gallery"
                  value=""
                  hideUrl
                  hideEmpty
                  onChange={(url) => {
                    if (url) setGalleryUrls((prev) => [...prev, url]);
                  }}
                  pickerTitle="Add gallery image"
                />
                {galleryUrls.length ? (
                  <div className="cms-gallery-row">
                    {galleryUrls.map((url, index) => (
                      <button
                        key={`${url}-${index}`}
                        type="button"
                        className="cms-gallery-thumb"
                        title="Remove"
                        onClick={() => setGalleryUrls((prev) => prev.filter((_, i) => i !== index))}
                      >
                        <img src={url} alt="" />
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Pricing & status</p>
                <div className="cms-split-3">
                  <label className="cms-field">
                    Price
                    <input value={editing.price || ""} onChange={(e) => setEditing((p) => ({ ...p, price: e.target.value }))} />
                  </label>
                  <label className="cms-field">
                    Duration
                    <input value={editing.duration || ""} onChange={(e) => setEditing((p) => ({ ...p, duration: e.target.value }))} />
                  </label>
                  <label className="cms-field">
                    Sort
                    <input
                      type="number"
                      value={editing.sortOrder ?? 0}
                      onChange={(e) => setEditing((p) => ({ ...p, sortOrder: Number(e.target.value) || 0 }))}
                    />
                  </label>
                </div>
                <CmsStatusRow
                  status={editing.status || "DRAFT"}
                  onStatusChange={(status) => setEditing((p) => ({ ...p, status }))}
                  flags={[
                    {
                      key: "active",
                      label: "Active",
                      checked: String(editing.status || "").toUpperCase() === "PUBLISHED",
                      onChange: (on) =>
                        setEditing((p) => ({ ...p, status: on ? "PUBLISHED" : "DRAFT" }))
                    }
                  ]}
                />
                <label className="cms-field">
                  Features (one per line)
                  <textarea rows={3} value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} />
                </label>
              </div>
              <div className="cms-span-2">
                <CmsSeoFields
                  compact
                  slugPrefix="skypc.in/"
                  value={{
                    seoTitle: editing.seoTitle,
                    seoDescription: editing.seoDescription,
                    slug: editing.slug
                  }}
                  onChange={(next) =>
                    setEditing((p) => ({
                      ...p,
                      seoTitle: next.seoTitle,
                      seoDescription: next.seoDescription,
                      slug: next.slug
                    }))
                  }
                />
              </div>
            </div>
            <div className="cms-drawer-foot">
              <button type="button" className="cms-btn cms-btn-primary" disabled={busy} onClick={save}>
                {busy ? "Saving…" : editing.id ? "Update" : "Create"}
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
