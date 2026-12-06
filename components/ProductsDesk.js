"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import CmsImageField from "@/components/CmsImageField";

function slugify(input) {
  return String(input || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function blankProduct() {
  return {
    id: "",
    name: "",
    slug: "",
    sku: "",
    shortDescription: "",
    imageUrl: "",
    price: "",
    stock: 0,
    sortOrder: 0,
    status: "PUBLISHED",
    categoryId: "",
    brandId: "",
    slugLocked: false
  };
}

export default function ProductsDesk({
  initialItems = [],
  categories = [],
  brands = [],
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
    if (openCreate || editId) router.replace("/admin/products");
  }

  const counts = useMemo(
    () => ({
      all: items.length,
      published: items.filter((row) => row.status === "PUBLISHED").length,
      draft: items.filter((row) => row.status === "DRAFT").length,
      low: items.filter((row) => Number(row.stock) <= 10).length
    }),
    [items]
  );

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((item) =>
      [item.name, item.slug, item.sku, item.category?.name, item.brand?.name, item.status]
        .join(" ")
        .toLowerCase()
        .includes(needle)
    );
  }, [items, q]);

  function startCreate() {
    setEditing({
      ...blankProduct(),
      sortOrder: (items[items.length - 1]?.sortOrder || 0) + 1
    });
    setMessage("");
    setError("");
  }

  function startEdit(item) {
    setEditing({
      ...blankProduct(),
      ...item,
      categoryId: item.categoryId || "",
      brandId: item.brandId || "",
      slugLocked: true
    });
    setMessage("");
    setError("");
  }

  function setName(value) {
    setEditing((prev) => ({
      ...prev,
      name: value,
      slug: prev.slugLocked || prev.id ? prev.slug : slugify(value)
    }));
  }

  async function save() {
    if (!editing?.name?.trim()) {
      setError("Product name is required");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    const isNew = !editing.id;
    const payload = {
      ...editing,
      categoryId: editing.categoryId || null,
      brandId: editing.brandId || null,
      stock: Number(editing.stock) || 0,
      slug: editing.slug || slugify(editing.name)
    };
    const response = await fetch("/api/cms/products", {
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
    setEditing({
      ...blankProduct(),
      ...data.item,
      categoryId: data.item.categoryId || "",
      brandId: data.item.brandId || "",
      slugLocked: true
    });
    setMessage(isNew ? "Product created" : "Product updated");
    router.refresh();
  }

  async function remove(id) {
    if (!window.confirm("Delete this product?")) return;
    setBusy(true);
    setError("");
    const response = await fetch(`/api/cms/products?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Delete failed");
      return;
    }
    setItems((prev) => prev.filter((row) => row.id !== id));
    if (editing?.id === id) closeEditor();
    setMessage("Product deleted");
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
          <span>Draft</span>
          <strong>{counts.draft}</strong>
        </article>
        <article className="cms-mini-stat">
          <span>Low stock</span>
          <strong>{counts.low}</strong>
        </article>
      </div>

      <article className="cms-card cms-card-flush">
        <div className="cms-table-toolbar">
          <p className="cms-muted" style={{ margin: 0, fontWeight: 700 }}>
            {filtered.length} product{filtered.length === 1 ? "" : "s"}
          </p>
          <div className="cms-table-toolbar-right">
            <input type="search" placeholder="Search products…" value={q} onChange={(e) => setQ(e.target.value)} />
            <button type="button" className="cms-btn cms-btn-primary" onClick={startCreate}>
              + Add product
            </button>
          </div>
        </div>
        {message && !editing ? <p className="cms-success cms-inline-note">{message}</p> : null}
        {error && !editing ? <p className="cms-error cms-inline-note">{error}</p> : null}

        <div className="cms-table-wrap cms-table-wrap-flush">
          <table className="cms-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Product</th>
                <th>Category</th>
                <th>Brand</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <div className="cms-empty">No products yet.</div>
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
                    <td>{item.category?.name || "—"}</td>
                    <td>{item.brand?.name || "—"}</td>
                    <td>{item.price || "—"}</td>
                    <td>
                      <span className={Number(item.stock) <= 10 ? "cms-pill warn" : undefined}>{item.stock}</span>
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
          <aside className="cms-drawer" aria-label="Product editor">
            <div className="cms-drawer-head">
              <div>
                <p className="cms-kicker">{editing.id ? "Update" : "New"}</p>
                <h2>{editing.id ? "Edit product" : "Add product"}</h2>
              </div>
              <button type="button" className="cms-icon-btn" onClick={closeEditor} aria-label="Close">
                ×
              </button>
            </div>
            <div className="cms-drawer-body cms-form-grid">
              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Basics</p>
                <p className="cms-form-hint">Name, URL slug and catalogue placement.</p>
                <div className="cms-form-grid" style={{ marginTop: 8 }}>
                  <label className="cms-span-2">
                    <span>Name</span>
                    <input
                      value={editing.name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Laptop Battery HP 15s"
                      autoFocus
                    />
                  </label>
                  <label>
                    <span>Slug</span>
                    <input
                      value={editing.slug}
                      onChange={(e) => setEditing((prev) => ({ ...prev, slug: e.target.value, slugLocked: true }))}
                      placeholder="auto-from-name"
                    />
                  </label>
                  <label>
                    <span>SKU</span>
                    <input
                      value={editing.sku}
                      onChange={(e) => setEditing((prev) => ({ ...prev, sku: e.target.value }))}
                      placeholder="SKU-001"
                    />
                  </label>
                  <label>
                    <span>Category</span>
                    <select value={editing.categoryId || ""} onChange={(e) => setEditing((prev) => ({ ...prev, categoryId: e.target.value }))}>
                      <option value="">Select category</option>
                      {categories.map((row) => (
                        <option key={row.id} value={row.id}>
                          {row.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>Brand</span>
                    <select value={editing.brandId || ""} onChange={(e) => setEditing((prev) => ({ ...prev, brandId: e.target.value }))}>
                      <option value="">Select brand</option>
                      {brands.map((row) => (
                        <option key={row.id} value={row.id}>
                          {row.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>

              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Pricing & stock</p>
                <div className="cms-form-grid" style={{ marginTop: 8 }}>
                  <label>
                    <span>Price</span>
                    <input
                      value={editing.price}
                      onChange={(e) => setEditing((prev) => ({ ...prev, price: e.target.value }))}
                      placeholder="₹1,299"
                    />
                  </label>
                  <label>
                    <span>Stock</span>
                    <input
                      type="number"
                      min={0}
                      value={editing.stock}
                      onChange={(e) => setEditing((prev) => ({ ...prev, stock: Number(e.target.value) || 0 }))}
                    />
                  </label>
                  <label>
                    <span>Sort</span>
                    <input
                      type="number"
                      value={editing.sortOrder}
                      onChange={(e) => setEditing((prev) => ({ ...prev, sortOrder: Number(e.target.value) || 0 }))}
                    />
                  </label>
                  <label>
                    <span>Status</span>
                    <select value={editing.status} onChange={(e) => setEditing((prev) => ({ ...prev, status: e.target.value }))}>
                      <option value="PUBLISHED">Published</option>
                      <option value="DRAFT">Draft</option>
                      <option value="ARCHIVED">Archived</option>
                    </select>
                  </label>
                </div>
              </div>

              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Details</p>
                <div className="cms-form-grid" style={{ marginTop: 8 }}>
                  <label className="cms-span-2">
                    <span>Short description</span>
                    <textarea
                      rows={3}
                      value={editing.shortDescription}
                      onChange={(e) => setEditing((prev) => ({ ...prev, shortDescription: e.target.value }))}
                      placeholder="One-line summary for the product card"
                    />
                  </label>
                  <div className="cms-span-2">
                    <CmsImageField
                      compact
                      label="Product image"
                      value={editing.imageUrl || ""}
                      onChange={(url) => setEditing((prev) => ({ ...prev, imageUrl: url }))}
                    />
                  </div>
                </div>
              </div>

              {error ? <p className="cms-error cms-span-2">{error}</p> : null}
              {message ? <p className="cms-success cms-span-2">{message}</p> : null}
            </div>
            <div className="cms-drawer-foot">
              <button type="button" className="cms-btn cms-btn-ghost" onClick={closeEditor}>
                Cancel
              </button>
              <button type="button" className="cms-btn cms-btn-primary" disabled={busy} onClick={save}>
                {busy ? "Saving…" : editing.id ? "Save changes" : "Save product"}
              </button>
            </div>
          </aside>
        </>
      ) : null}
    </div>
  );
}
