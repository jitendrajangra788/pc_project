"use client";

import CmsRowActions from "@/components/CmsRowActions";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import CmsImageField from "@/components/CmsImageField";
import CmsSeoFields from "@/components/CmsSeoFields";
import CmsOfferField from "@/components/CmsOfferField";
import { computeOfferPrice } from "@/lib/offer-price";

function blankPackage(subServiceId = "") {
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
    schemaJson: "",
    subServiceId
  };
}

function flattenPackages(subServices) {
  const rows = [];
  for (const sub of subServices || []) {
    const packages = Array.isArray(sub.packages) ? sub.packages : [];
    packages.forEach((pkg, index) => {
      rows.push({
        key: `${sub.id}:${pkg.id || index}`,
        subServiceId: sub.id,
        subServiceName: sub.name,
        serviceName: sub.service?.name || "",
        packageIndex: index,
        id: pkg.id || "",
        name: pkg.name || "",
        slug: pkg.slug || "",
        price: pkg.price || "",
        discount: pkg.discount ? String(pkg.discount) : "",
        duration: pkg.duration || "",
        description: pkg.description || "",
        imageUrl: pkg.imageUrl || sub.imageUrl || "",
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
      });
    });
  }
  return rows;
}

function toggleBrand(list, name) {
  const current = Array.isArray(list) ? list : [];
  return current.includes(name) ? current.filter((item) => item !== name) : [...current, name];
}

export default function PackagesDesk({ initialSubServices = [], brands = [], openCreate = false }) {
  const router = useRouter();
  const [subs, setSubs] = useState(initialSubServices);
  const [editing, setEditing] = useState(null);
  const [isNew, setIsNew] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    setSubs(initialSubServices);
  }, [initialSubServices]);

  useEffect(() => {
    if (!openCreate) return;
    const first = initialSubServices[0]?.id || "";
    setEditing(blankPackage(first));
    setIsNew(true);
    setMessage("");
    setError("");
  }, [openCreate, initialSubServices]);

  useEffect(() => {
    document.body.classList.toggle("cms-drawer-lock", Boolean(editing));
    return () => document.body.classList.remove("cms-drawer-lock");
  }, [editing]);

  const rows = useMemo(() => flattenPackages(subs), [subs]);
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter((row) =>
      [row.name, row.subServiceName, row.serviceName, row.price, ...(row.brands || [])]
        .join(" ")
        .toLowerCase()
        .includes(needle)
    );
  }, [rows, q]);

  const brandOptions = useMemo(
    () =>
      (brands || [])
        .filter((b) => String(b.status || "PUBLISHED").toUpperCase() === "PUBLISHED")
        .map((b) => b.name)
        .filter(Boolean),
    [brands]
  );

  function closeEditor() {
    setEditing(null);
    setIsNew(false);
    setError("");
  }

  function startCreate() {
    const first = subs[0]?.id || "";
    setEditing(blankPackage(first));
    setIsNew(true);
    setMessage("");
    setError("");
  }

  function startEdit(row) {
    setEditing({ ...blankPackage(), ...row });
    setIsNew(false);
    setMessage("");
    setError("");
  }

  async function save() {
    if (!editing?.name?.trim()) {
      setError("Sub service name is required");
      return;
    }
    if (!editing.subServiceId) {
      setError("Parent category (Screen / Battery…) is required");
      return;
    }
    if (!String(editing.price || "").trim()) {
      setError("Price is required on Sub Services");
      return;
    }
    const parent = subs.find((s) => s.id === editing.subServiceId);
    if (!parent) {
      setError("Parent category not found");
      return;
    }

    const nextPackage = {
      id: editing.id,
      name: editing.name.trim(),
      slug: editing.slug || "",
      price: editing.price || "",
      discount: editing.discount || "",
      duration: editing.duration || "",
      description: editing.description || "",
      imageUrl: editing.imageUrl || parent.imageUrl || "",
      badge: editing.badge || "",
      rating: editing.rating || "",
      reviews: editing.reviews || "",
      features: String(editing.featuresText || "")
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      brands: Array.isArray(editing.brands) ? editing.brands.filter(Boolean) : [],
      seoTitle: editing.seoTitle || "",
      seoDescription: editing.seoDescription || "",
      h1: editing.h1 || "",
      h2: editing.h2 || "",
      h3: editing.h3 || "",
      canonicalUrl: editing.canonicalUrl || "",
      noIndex: Boolean(editing.noIndex),
      schemaJson: editing.schemaJson || ""
    };

    let packages = Array.isArray(parent.packages) ? parent.packages.map((p) => ({ ...p })) : [];
    if (isNew) {
      packages.push(nextPackage);
    } else if (typeof editing.packageIndex === "number") {
      packages[editing.packageIndex] = nextPackage;
    } else {
      packages.push(nextPackage);
    }

    setBusy(true);
    setError("");
    setMessage("");
    const response = await fetch("/api/cms/sub-services", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...parent,
        packages
      })
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Save failed");
      return;
    }
    setSubs((prev) => prev.map((row) => (row.id === data.item.id ? data.item : row)));
    setMessage(isNew ? "Sub service created" : "Sub service updated");
    closeEditor();
    router.refresh();
  }

  async function removeRow(row) {
    if (!window.confirm(`Delete “${row.name}”?`)) return;
    const parent = subs.find((s) => s.id === row.subServiceId);
    if (!parent) return;
    const packages = (parent.packages || []).filter((_, index) => index !== row.packageIndex);
    setBusy(true);
    setError("");
    const response = await fetch("/api/cms/sub-services", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...parent, packages })
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Delete failed");
      return;
    }
    setSubs((prev) => prev.map((item) => (item.id === data.item.id ? data.item : item)));
    if (editing?.key === row.key) closeEditor();
    setMessage("Sub service deleted");
    router.refresh();
  }

  return (
    <div className="cms-blog-desk">
      <article className="cms-card cms-card-flush">
        <div className="cms-table-toolbar">
          <p className="cms-muted" style={{ margin: 0, fontWeight: 700 }}>
            {filtered.length} sub service{filtered.length === 1 ? "" : "s"}
          </p>
          <div className="cms-table-toolbar-right">
            <input type="search" placeholder="Search cracked screen, lines…" value={q} onChange={(e) => setQ(e.target.value)} />
            <button type="button" className="cms-btn cms-btn-primary" onClick={startCreate}>
              + Add Sub Service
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
                <th>Sub service</th>
                <th>Brands</th>
                <th>Category</th>
                <th>Service</th>
                <th>Price</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="cms-empty">
                      <p style={{ margin: "0 0 12px" }}>
                        No sub services yet. Add Screen / Battery under Categories first, then add Cracked screen, Lines…
                      </p>
                      <button type="button" className="cms-btn cms-btn-primary" onClick={startCreate}>
                        + Add Sub Service
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((row) => (
                  <tr key={row.key}>
                    <td>
                      {row.imageUrl ? (
                        <img className="cms-table-thumb cms-table-thumb-round" src={row.imageUrl} alt="" />
                      ) : (
                        <span className="cms-table-thumb cms-table-thumb-round" />
                      )}
                    </td>
                    <td>
                      <strong>{row.name}</strong>
                      {row.badge ? <div className="cms-muted">{row.badge}</div> : null}
                    </td>
                    <td>
                      {(row.brands || []).length
                        ? (row.brands || []).join(", ")
                        : <span className="cms-muted">All</span>}
                    </td>
                    <td>{row.subServiceName}</td>
                    <td>{row.serviceName || "—"}</td>
                    <td>
                      {(() => {
                        const offer = computeOfferPrice(row.price, row.discount);
                        if (!offer) return row.price || "—";
                        return (
                          <>
                            <strong>{offer.offer}</strong>{" "}
                            <s className="cms-muted">{offer.mrp}</s>
                            <div className="cms-muted">{offer.discount}% OFF</div>
                          </>
                        );
                      })()}
                    </td>
                    <td>
                      <div className="cms-table-actions">
                        <CmsRowActions
                          disabled={busy}
                          onEdit={() => startEdit(row)}
                          onDelete={() => removeRow(row)}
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
          <aside className="cms-drawer" aria-label="Sub service editor">
            <div className="cms-drawer-head">
              <div>
                <p className="cms-kicker">{isNew ? "Tier 3 · Sub Service" : "Update · Sub Service"}</p>
                <h2>{isNew ? "Add sub service" : "Edit sub service"}</h2>
              </div>
              <button type="button" className="cms-icon-btn" onClick={closeEditor} aria-label="Close">
                ×
              </button>
            </div>
            <div className="cms-drawer-body cms-form-grid">
              {error ? <p className="cms-error cms-span-2">{error}</p> : null}
              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Basics</p>
                <label className="cms-field">
                  Parent category (Screen, Battery…)
                  <select
                    value={editing.subServiceId || ""}
                    onChange={(e) => setEditing((p) => ({ ...p, subServiceId: e.target.value }))}
                    disabled={!isNew}
                  >
                    <option value="">Select category</option>
                    {subs.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.service?.name ? `${sub.service.name} → ${sub.name}` : sub.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="cms-field">
                  Title
                  <input value={editing.name} onChange={(e) => setEditing((p) => ({ ...p, name: e.target.value }))} placeholder="Cracked screen replacement" />
                </label>
                <div className="cms-split-3">
                  <label className="cms-field">
                    Price (required)
                    <input value={editing.price || ""} onChange={(e) => setEditing((p) => ({ ...p, price: e.target.value }))} placeholder="₹2,999" />
                  </label>
                  <label className="cms-field">
                    Duration
                    <input value={editing.duration || ""} onChange={(e) => setEditing((p) => ({ ...p, duration: e.target.value }))} placeholder="45–90 mins" />
                  </label>
                  <label className="cms-field">
                    Badge
                    <input value={editing.badge || ""} onChange={(e) => setEditing((p) => ({ ...p, badge: e.target.value }))} placeholder="Most booked" />
                  </label>
                </div>
                <CmsOfferField
                  price={editing.price}
                  discount={editing.discount}
                  onChange={(discount) => setEditing((p) => ({ ...p, discount }))}
                />
                <div className="cms-split-3">
                  <label className="cms-field">
                    Rating
                    <input value={editing.rating || ""} onChange={(e) => setEditing((p) => ({ ...p, rating: e.target.value }))} />
                  </label>
                  <label className="cms-field">
                    Reviews
                    <input value={editing.reviews || ""} onChange={(e) => setEditing((p) => ({ ...p, reviews: e.target.value }))} />
                  </label>
                  <label className="cms-field">
                    Id
                    <input value={editing.id || ""} onChange={(e) => setEditing((p) => ({ ...p, id: e.target.value }))} placeholder="crack" />
                  </label>
                </div>
                <label className="cms-field">
                  Description
                  <input value={editing.description || ""} onChange={(e) => setEditing((p) => ({ ...p, description: e.target.value }))} />
                </label>
                <label className="cms-field">
                  Bullets (one per line)
                  <textarea rows={3} value={editing.featuresText || ""} onChange={(e) => setEditing((p) => ({ ...p, featuresText: e.target.value }))} />
                </label>
                <div className="cms-field">
                  <span>Brands (konse brand ke liye)</span>
                  <p className="cms-muted" style={{ margin: "6px 0 10px", fontSize: 13 }}>
                    Select brands — empty = all brands. Brands desk se list aati hai.
                  </p>
                  {brandOptions.length ? (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {brandOptions.map((name) => {
                        const active = (editing.brands || []).includes(name);
                        return (
                          <button
                            key={name}
                            type="button"
                            className={`cms-chip${active ? " is-active" : ""}`}
                            onClick={() => setEditing((p) => ({ ...p, brands: toggleBrand(p.brands, name) }))}
                          >
                            {name}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="cms-muted" style={{ margin: 0 }}>
                      No brands yet — pehle Brands desk pe add karein.
                    </p>
                  )}
                </div>
                <CmsImageField
                  label="Image"
                  value={editing.imageUrl || ""}
                  hideUrl
                  hideEmpty={!editing.imageUrl}
                  onChange={(url) => setEditing((p) => ({ ...p, imageUrl: url }))}
                  pickerTitle="Choose sub service image"
                />
              </div>
              <div className="cms-span-2">
                <CmsSeoFields
                  slugPrefix="skypc.in/"
                  value={{
                    slug: editing.slug,
                    seoTitle: editing.seoTitle,
                    seoDescription: editing.seoDescription,
                    h1: editing.h1,
                    h2: editing.h2,
                    h3: editing.h3,
                    canonicalUrl: editing.canonicalUrl,
                    noIndex: editing.noIndex,
                    schemaJson: editing.schemaJson
                  }}
                  onChange={(next) =>
                    setEditing((p) => ({
                      ...p,
                      slug: next.slug,
                      seoTitle: next.seoTitle,
                      seoDescription: next.seoDescription,
                      h1: next.h1,
                      h2: next.h2,
                      h3: next.h3,
                      canonicalUrl: next.canonicalUrl,
                      noIndex: next.noIndex,
                      schemaJson: next.schemaJson
                    }))
                  }
                />
              </div>
            </div>
            <div className="cms-drawer-foot">
              <button type="button" className="cms-btn cms-btn-primary" disabled={busy} onClick={save}>
                {busy ? "Saving…" : isNew ? "Create" : "Update"}
              </button>
              <button type="button" className="cms-btn cms-btn-ghost" onClick={closeEditor}>
                Cancel
              </button>
            </div>
          </aside>
        </>
      ) : null}
    </div>
  );
}
