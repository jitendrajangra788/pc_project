"use client";

import { withAutoSlug } from "@/lib/slug";

import CmsRowActions from "@/components/CmsRowActions";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CmsImageField from "@/components/CmsImageField";
import CmsStatusRow from "@/components/CmsStatusRow";
import CmsOfferField from "@/components/CmsOfferField";

/**
 * Tier 2 — Categories (Screen, Battery…)
 * Category itself: name, tile image, parent, sort, status (NO category price)
 * Nested Sub Services (Tier 3): title, price, duration, badge, image… editable here too
 */
function blankPackage() {
  return {
    id: "",
    name: "",
    slug: "",
    price: "",
    discount: "",
    duration: "45–90 mins",
    description: "",
    imageUrl: "",
    badge: "",
    rating: "",
    reviews: "",
    featuresText: "",
    brands: [],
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

function packagesFromItem(item) {
  const fallbackImage = item?.imageUrl || "";
  return (Array.isArray(item?.packages) ? item.packages : []).map((pkg) => ({
    id: pkg.id || "",
    name: pkg.name || "",
    slug: pkg.slug || "",
    price: pkg.price || "",
    discount: pkg.discount ? String(pkg.discount) : "",
    duration: pkg.duration || "45–90 mins",
    description: pkg.description || "",
    imageUrl: pkg.imageUrl || fallbackImage || "",
    badge: pkg.badge || "",
    rating: pkg.rating || "",
    reviews: pkg.reviews || "",
    featuresText: Array.isArray(pkg.features) ? pkg.features.join("\n") : "",
    brands: Array.isArray(pkg.brands) ? pkg.brands.filter(Boolean) : [],
    seoTitle: pkg.seoTitle || "",
    seoDescription: pkg.seoDescription || "",
    h1: pkg.h1 || "",
    h2: pkg.h2 || "",
    h3: pkg.h3 || "",
    canonicalUrl: pkg.canonicalUrl || "",
    noIndex: Boolean(pkg.noIndex),
    schemaJson: pkg.schemaJson || ""
  }));
}

function toggleBrand(list, name) {
  const current = Array.isArray(list) ? list : [];
  return current.includes(name) ? current.filter((item) => item !== name) : [...current, name];
}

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
  brands = [],
  defaultServiceId = "",
  openCreate = false,
  editId = ""
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [editing, setEditing] = useState(null);
  const [packageRows, setPackageRows] = useState([]);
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
    setPackageRows([]);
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

  const brandOptions = useMemo(
    () =>
      (brands || [])
        .filter((b) => String(b.status || "PUBLISHED").toUpperCase() === "PUBLISHED")
        .map((b) => b.name)
        .filter(Boolean),
    [brands]
  );

  function startCreate() {
    setEditing(blankCategory(defaultServiceId));
    setPackageRows([]);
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
    setPackageRows(packagesFromItem(item));
    setMessage("");
    setError("");
  }

  function updatePackageRow(index, patch) {
    setPackageRows((prev) => prev.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  function addPackageRow() {
    setPackageRows((prev) => [
      ...prev,
      {
        ...blankPackage(),
        imageUrl: editing?.imageUrl || ""
      }
    ]);
  }

  function removePackageRow(index) {
    setPackageRows((prev) => prev.filter((_, i) => i !== index));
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
    const namedPackages = packageRows.filter((row) => String(row.name || "").trim());
    const missingPrice = namedPackages.find((row) => !String(row.price || "").trim());
    if (missingPrice) {
      setError(`Sub Service “${missingPrice.name}” me price required hai`);
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");
    const isNew = !editing.id;
    const payload = {
      ...editing,
      price: "",
      duration: "",
      features: Array.isArray(editing.features) ? editing.features : [],
      gallery: Array.isArray(editing.gallery) ? editing.gallery : [],
      packages: namedPackages.map((row) => ({
        id: row.id,
        name: row.name,
        slug: row.slug,
        price: row.price,
        discount: row.discount || "",
        duration: row.duration,
        description: row.description,
        imageUrl: row.imageUrl || editing.imageUrl || "",
        badge: row.badge,
        rating: row.rating,
        reviews: row.reviews,
        features: String(row.featuresText || "")
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
        brands: Array.isArray(row.brands) ? row.brands.filter(Boolean) : [],
        seoTitle: row.seoTitle,
        seoDescription: row.seoDescription,
        h1: row.h1,
        h2: row.h2,
        h3: row.h3,
        canonicalUrl: row.canonicalUrl,
        noIndex: Boolean(row.noIndex),
        schemaJson: row.schemaJson
      }))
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
    setPackageRows(packagesFromItem(data.item));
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
                        Add Screen / Battery, then uske andar Sub Services with price.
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
                  <input value={editing.name} onChange={(e) => setEditing((p) => withAutoSlug(p, e.target.value))} placeholder="e.g. Screen" />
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
                    placeholder="Tile note — category pe price nahi"
                  />
                </label>
              </div>

              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Tile image</p>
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
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                  <div>
                    <p className="cms-form-section-title" style={{ marginBottom: 4 }}>
                      3. Sub Services (with price)
                    </p>
                    <p className="cms-muted" style={{ margin: 0, fontSize: 13 }}>
                      Cracked screen, lines… — price / duration yahan. Category tile pe price nahi.
                    </p>
                  </div>
                  <button type="button" className="cms-btn cms-btn-ghost" onClick={addPackageRow}>
                    + Add Sub Service
                  </button>
                </div>

                {packageRows.length === 0 ? (
                  <p className="cms-muted" style={{ marginTop: 12 }}>
                    No sub services yet. Add cracked screen, lines & banding… with price.
                  </p>
                ) : (
                  <div style={{ display: "grid", gap: 14, marginTop: 12 }}>
                    {packageRows.map((row, index) => (
                      <div
                        key={`pkg-${index}`}
                        style={{
                          border: "1px solid var(--cms-border, #e5e7eb)",
                          borderRadius: 12,
                          padding: 12,
                          display: "grid",
                          gap: 10
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
                          <strong style={{ fontSize: 13 }}>Sub Service {index + 1}</strong>
                          <button
                            type="button"
                            className="cms-btn cms-btn-danger"
                            style={{ minHeight: 32, padding: "0 10px" }}
                            onClick={() => removePackageRow(index)}
                          >
                            Remove
                          </button>
                        </div>
                        <label className="cms-field">
                          Title
                          <input
                            value={row.name}
                            onChange={(e) => updatePackageRow(index, { name: e.target.value })}
                            placeholder="Cracked screen replacement"
                          />
                        </label>
                        <div className="cms-split-3">
                          <label className="cms-field">
                            Price (required)
                            <input
                              value={row.price}
                              onChange={(e) => updatePackageRow(index, { price: e.target.value })}
                              placeholder="₹2,999"
                            />
                          </label>
                          <label className="cms-field">
                            Duration
                            <input
                              value={row.duration}
                              onChange={(e) => updatePackageRow(index, { duration: e.target.value })}
                              placeholder="45–90 mins"
                            />
                          </label>
                          <label className="cms-field">
                            Badge
                            <input
                              value={row.badge}
                              onChange={(e) => updatePackageRow(index, { badge: e.target.value })}
                              placeholder="Most booked"
                            />
                          </label>
                        </div>
                        <CmsOfferField
                          price={row.price}
                          discount={row.discount}
                          onChange={(discount) => updatePackageRow(index, { discount })}
                        />
                        <div className="cms-split-3">
                          <label className="cms-field">
                            Rating
                            <input
                              value={row.rating}
                              onChange={(e) => updatePackageRow(index, { rating: e.target.value })}
                              placeholder="4.7"
                            />
                          </label>
                          <label className="cms-field">
                            Reviews
                            <input
                              value={row.reviews}
                              onChange={(e) => updatePackageRow(index, { reviews: e.target.value })}
                              placeholder="214"
                            />
                          </label>
                          <label className="cms-field">
                            Id (optional)
                            <input
                              value={row.id}
                              onChange={(e) => updatePackageRow(index, { id: e.target.value })}
                              placeholder="crack"
                            />
                          </label>
                        </div>
                        <label className="cms-field">
                          Short description
                          <input
                            value={row.description}
                            onChange={(e) => updatePackageRow(index, { description: e.target.value })}
                          />
                        </label>
                        <label className="cms-field">
                          Bullets (one per line)
                          <textarea
                            rows={2}
                            value={row.featuresText}
                            onChange={(e) => updatePackageRow(index, { featuresText: e.target.value })}
                          />
                        </label>
                        <div className="cms-field">
                          <span>Brands</span>
                          <p className="cms-muted" style={{ margin: "6px 0 10px", fontSize: 12 }}>
                            Empty = all brands
                          </p>
                          {brandOptions.length ? (
                            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                              {brandOptions.map((name) => {
                                const active = (row.brands || []).includes(name);
                                return (
                                  <button
                                    key={`${index}-${name}`}
                                    type="button"
                                    className={`cms-chip${active ? " is-active" : ""}`}
                                    onClick={() => updatePackageRow(index, { brands: toggleBrand(row.brands, name) })}
                                  >
                                    {name}
                                  </button>
                                );
                              })}
                            </div>
                          ) : (
                            <p className="cms-muted" style={{ margin: 0, fontSize: 12 }}>
                              Brands desk pe brands add karein.
                            </p>
                          )}
                        </div>
                        <CmsImageField
                          label="Sub Service image"
                          value={row.imageUrl}
                          hideUrl
                          hideEmpty={!row.imageUrl}
                          onChange={(url) => updatePackageRow(index, { imageUrl: url })}
                          pickerTitle="Choose sub service image"
                        />
                        <p className="cms-muted" style={{ margin: 0, fontSize: 12 }}>
                          Full H1/H2/H3 + SEO:{" "}
                          <Link href="/admin/packages" style={{ fontWeight: 700 }}>
                            Sub Services
                          </Link>{" "}
                          desk pe edit karein.
                        </p>
                      </div>
                    ))}
                  </div>
                )}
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
