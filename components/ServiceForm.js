"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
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

export default function ServiceForm({ initialItem = null, categories = [] }) {
  const router = useRouter();
  const [editing, setEditing] = useState(() =>
    initialItem
      ? {
          ...blankService(),
          ...initialItem,
          features: Array.isArray(initialItem.features) ? initialItem.features : [],
          categoryId: initialItem.categoryId || ""
        }
      : blankService()
  );
  const [featuresText, setFeaturesText] = useState(() =>
    (Array.isArray(initialItem?.features) ? initialItem.features : []).join("\n")
  );
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function save() {
    if (!editing.name.trim()) {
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
    setMessage(isNew ? "Service created" : "Service updated");
    router.refresh();
    if (isNew) {
      router.push(`/admin/services/${data.item.id}`);
      return;
    }
    setEditing((prev) => ({
      ...prev,
      ...data.item,
      categoryId: data.item.categoryId || "",
      features: data.item.features || []
    }));
    setFeaturesText((data.item.features || []).join("\n"));
  }

  async function remove() {
    if (!editing.id || !window.confirm("Delete this service?")) return;
    setBusy(true);
    setError("");
    const response = await fetch(`/api/cms/services?id=${encodeURIComponent(editing.id)}`, {
      method: "DELETE"
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Delete failed");
      return;
    }
    router.push("/admin/services");
    router.refresh();
  }

  return (
    <article className="cms-card">
      <h2>{editing.id ? "Edit service" : "Add service"}</h2>
      {message ? <p className="cms-success">{message}</p> : null}
      {error ? <p className="cms-error">{error}</p> : null}
      <div className="cms-form-grid">
        <label className="cms-field">
          Service name
          <input
            value={editing.name}
            onChange={(event) => setEditing((prev) => ({ ...prev, name: event.target.value }))}
          />
        </label>
        <label className="cms-field">
          Short description
          <textarea
            rows={2}
            value={editing.shortDescription || ""}
            onChange={(event) => setEditing((prev) => ({ ...prev, shortDescription: event.target.value }))}
          />
        </label>
        <label className="cms-field">
          Full description
          <textarea
            rows={5}
            value={editing.fullDescription || ""}
            onChange={(event) => setEditing((prev) => ({ ...prev, fullDescription: event.target.value }))}
          />
        </label>
        <CmsImageField
          label="Service image"
          value={editing.imageUrl}
          hideUrl
          hideEmpty={!editing.imageUrl}
          onChange={(url) => setEditing((prev) => ({ ...prev, imageUrl: url }))}
          showAlt
          altValue={editing.imageAlt || ""}
          onAltChange={(alt) => setEditing((prev) => ({ ...prev, imageAlt: alt }))}
          pickerTitle="Choose service image"
        />
        <CmsImageField
          label="Icon image"
          value={editing.iconUrl}
          hideUrl
          hideEmpty={!editing.iconUrl}
          onChange={(url) => setEditing((prev) => ({ ...prev, iconUrl: url }))}
          pickerTitle="Choose service icon"
        />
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
            Starting price
            <input
              value={editing.startingPrice || ""}
              onChange={(event) => setEditing((prev) => ({ ...prev, startingPrice: event.target.value }))}
              placeholder="₹499"
            />
          </label>
          <label className="cms-field">
            Duration
            <input
              value={editing.duration || ""}
              onChange={(event) => setEditing((prev) => ({ ...prev, duration: event.target.value }))}
              placeholder="45–90 min"
            />
          </label>
          <label className="cms-field">
            Display order
            <input
              type="number"
              value={editing.sortOrder ?? 0}
              onChange={(event) => setEditing((prev) => ({ ...prev, sortOrder: Number(event.target.value) || 0 }))}
            />
          </label>
        </div>
        <label className="cms-field">
          Features (one per line)
          <textarea rows={4} value={featuresText} onChange={(event) => setFeaturesText(event.target.value)} />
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
          <label className="cms-check-row">
            <input
              type="checkbox"
              checked={editing.available !== false}
              onChange={(event) => setEditing((prev) => ({ ...prev, available: event.target.checked }))}
            />
            Active / available
          </label>
          <label className="cms-check-row">
            <input
              type="checkbox"
              checked={editing.showOnHomepage !== false}
              onChange={(event) => setEditing((prev) => ({ ...prev, showOnHomepage: event.target.checked }))}
            />
            Show on homepage
          </label>
        </div>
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
          onChange={(next) => setEditing((prev) => ({ ...prev, ...next }))}
        />
        <div className="cms-actions">
          <button type="button" className="cms-btn cms-btn-primary" disabled={busy} onClick={save}>
            {busy ? "Saving…" : editing.id ? "Update service" : "Create service"}
          </button>
          <Link className="cms-btn cms-btn-ghost" href="/admin/services">
            Back to list
          </Link>
          {editing.id ? (
            <button type="button" className="cms-btn cms-btn-danger" disabled={busy} onClick={remove}>
              Delete
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
