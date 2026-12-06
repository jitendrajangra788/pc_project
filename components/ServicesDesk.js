"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import CmsImageField from "@/components/CmsImageField";
import CmsSeoFields from "@/components/CmsSeoFields";

function blankService() {
  return {
    id: "",
    name: "",
    slug: "",
    shortDescription: "",
    fullDescription: "",
    imageUrl: "",
    imageAlt: "",
    iconUrl: "",
    startingPrice: "",
    duration: "",
    features: [],
    available: true,
    showOnHomepage: true,
    status: "PUBLISHED",
    sortOrder: 0,
    categoryId: "",
    seoTitle: "",
    seoDescription: "",
    h1: "",
    h2: "",
    h3: "",
    canonicalUrl: "",
    noIndex: false,
    schemaJson: "",
    flow: null
  };
}

export default function ServicesDesk({ initialItems = [], categories = [], openCreate = false, editId = "" }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [editing, setEditing] = useState(null);
  const [featuresText, setFeaturesText] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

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
    if (openCreate || editId) router.replace("/admin/services");
  }

  const counts = useMemo(
    () => ({
      all: items.length,
      published: items.filter((item) => item.status === "PUBLISHED").length,
      draft: items.filter((item) => item.status === "DRAFT").length
    }),
    [items]
  );

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
      if (!needle) return true;
      return [item.name, item.slug, item.shortDescription, item.category?.name, item.status]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [items, q, statusFilter]);

  function startCreate() {
    setEditing({
      ...blankService(),
      sortOrder: (items[items.length - 1]?.sortOrder || 0) + 1
    });
    setFeaturesText("");
    setMessage("");
    setError("");
  }

  function startEdit(item) {
    setEditing({
      ...blankService(),
      ...item,
      categoryId: item.categoryId || ""
    });
    setFeaturesText((item.features || []).join("\n"));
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
    const isNew = !editing.id;
    const payload = {
      ...editing,
      features: featuresText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      categoryId: editing.categoryId || null,
      flow: editing.flow || undefined
    };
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
    setEditing({ ...blankService(), ...data.item, categoryId: data.item.categoryId || "" });
    setFeaturesText((data.item.features || []).join("\n"));
    setMessage(isNew ? "Service created" : "Service updated");
    router.refresh();
  }

  async function remove(id) {
    if (!window.confirm("Delete this service?")) return;
    setBusy(true);
    setError("");
    const response = await fetch(`/api/cms/services?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Delete failed");
      return;
    }
    setItems((prev) => prev.filter((row) => row.id !== id));
    if (editing?.id === id) closeEditor();
    setMessage("Service deleted");
    router.refresh();
  }

  return (
    <div className="cms-blog-desk">
      <div className="cms-stat-row">
        <article className="cms-mini-stat">
          <span>Total</span>
          <strong>{counts.all}</strong>
        </article>
        <article className="cms-mini-stat">
          <span>Published</span>
          <strong>{counts.published}</strong>
        </article>
        <article className="cms-mini-stat">
          <span>Drafts</span>
          <strong>{counts.draft}</strong>
        </article>
        <article className="cms-mini-stat">
          <span>Showing</span>
          <strong>{filtered.length}</strong>
        </article>
      </div>

      <article className="cms-card cms-card-flush">
        <div className="cms-table-toolbar">
          <div className="cms-filter-chips">
            {[
              ["ALL", `All (${counts.all})`],
              ["PUBLISHED", `Published (${counts.published})`],
              ["DRAFT", `Draft (${counts.draft})`]
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={`cms-chip${statusFilter === value ? " is-active" : ""}`}
                onClick={() => setStatusFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="cms-table-toolbar-right">
            <input type="search" placeholder="Search services…" value={q} onChange={(e) => setQ(e.target.value)} />
            <button type="button" className="cms-btn cms-btn-primary" onClick={startCreate}>
              + Add Service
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
                <th>Service</th>
                <th>Category</th>
                <th>Price</th>
                <th>Status</th>
                <th>Homepage</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="cms-empty">No services found.</div>
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className={editing?.id === item.id ? "is-selected" : undefined}>
                    <td>
                      {item.imageUrl || item.iconUrl ? (
                        <img className="cms-table-thumb cms-table-thumb-round" src={item.imageUrl || item.iconUrl} alt="" />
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
                    <td>{item.category?.name || "—"}</td>
                    <td>{item.startingPrice || "—"}</td>
                    <td>
                      <span className={`cms-pill ${item.status === "PUBLISHED" ? "ok" : "warn"}`}>{item.status}</span>
                    </td>
                    <td>
                      <span className={`cms-pill ${item.showOnHomepage !== false ? "ok" : "muted"}`}>
                        {item.showOnHomepage !== false ? "Yes" : "No"}
                      </span>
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
          <aside className="cms-drawer" aria-label="Service editor">
            <div className="cms-drawer-head">
              <div>
                <p className="cms-kicker">{editing.id ? "Update service" : "New service"}</p>
                <h2>{editing.id ? "Edit service" : "Add service"}</h2>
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
                  Service name
                  <input value={editing.name} onChange={(e) => setEditing((p) => ({ ...p, name: e.target.value }))} />
                </label>
                <label className="cms-field">
                  Short description
                  <textarea rows={2} value={editing.shortDescription || ""} onChange={(e) => setEditing((p) => ({ ...p, shortDescription: e.target.value }))} />
                </label>
                <label className="cms-field">
                  Full description
                  <textarea rows={4} value={editing.fullDescription || ""} onChange={(e) => setEditing((p) => ({ ...p, fullDescription: e.target.value }))} />
                </label>
                <label className="cms-field">
                  Category
                  <select value={editing.categoryId || ""} onChange={(e) => setEditing((p) => ({ ...p, categoryId: e.target.value }))}>
                    <option value="">No category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Media</p>
                <CmsImageField
                  label="Service image"
                  value={editing.imageUrl}
                  hideUrl
                  hideEmpty={!editing.imageUrl}
                  onChange={(url) => setEditing((p) => ({ ...p, imageUrl: url }))}
                  showAlt
                  altValue={editing.imageAlt || ""}
                  onAltChange={(alt) => setEditing((p) => ({ ...p, imageAlt: alt }))}
                  pickerTitle="Choose service image"
                />
                <CmsImageField
                  label="Icon image"
                  value={editing.iconUrl}
                  hideUrl
                  hideEmpty={!editing.iconUrl}
                  onChange={(url) => setEditing((p) => ({ ...p, iconUrl: url }))}
                  pickerTitle="Choose service icon"
                />
              </div>
              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Pricing & status</p>
                <div className="cms-split-3">
                  <label className="cms-field">
                    Starting price
                    <input value={editing.startingPrice || ""} onChange={(e) => setEditing((p) => ({ ...p, startingPrice: e.target.value }))} />
                  </label>
                  <label className="cms-field">
                    Duration
                    <input value={editing.duration || ""} onChange={(e) => setEditing((p) => ({ ...p, duration: e.target.value }))} />
                  </label>
                  <label className="cms-field">
                    Sort
                    <input type="number" value={editing.sortOrder ?? 0} onChange={(e) => setEditing((p) => ({ ...p, sortOrder: Number(e.target.value) || 0 }))} />
                  </label>
                </div>
                <label className="cms-field">
                  Features (one per line)
                  <textarea rows={4} value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} />
                </label>
                <div className="cms-split-3">
                  <label className="cms-field">
                    Status
                    <select value={editing.status || "DRAFT"} onChange={(e) => setEditing((p) => ({ ...p, status: e.target.value }))}>
                      <option value="DRAFT">DRAFT</option>
                      <option value="PUBLISHED">PUBLISHED</option>
                      <option value="ARCHIVED">ARCHIVED</option>
                    </select>
                  </label>
                  <label className="cms-check-row">
                    <input type="checkbox" checked={editing.available !== false} onChange={(e) => setEditing((p) => ({ ...p, available: e.target.checked }))} />
                    Active
                  </label>
                  <label className="cms-check-row">
                    <input type="checkbox" checked={editing.showOnHomepage !== false} onChange={(e) => setEditing((p) => ({ ...p, showOnHomepage: e.target.checked }))} />
                    Homepage
                  </label>
                </div>
              </div>
              <div className="cms-span-2">
                <CmsSeoFields
                  slugPrefix="skypc.in/services/"
                  value={{
                    seoTitle: editing.seoTitle,
                    seoDescription: editing.seoDescription,
                    slug: editing.slug,
                    h1: editing.h1,
                    h2: editing.h2,
                    h3: editing.h3,
                    canonicalUrl: editing.canonicalUrl,
                    noIndex: editing.noIndex,
                    schemaJson: editing.schemaJson
                  }}
                  onChange={(next) => setEditing((p) => ({ ...p, ...next }))}
                />
              </div>
            </div>
            <div className="cms-drawer-foot">
              <button type="button" className="cms-btn cms-btn-primary" disabled={busy} onClick={save}>
                {busy ? "Saving…" : editing.id ? "Update service" : "Create service"}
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
