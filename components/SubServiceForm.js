"use client";

import { withAutoSlug } from "@/lib/slug";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import CmsImageField from "@/components/CmsImageField";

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

export default function SubServiceForm({ initialItem = null, services = [], defaultServiceId = "" }) {
  const router = useRouter();
  const [editing, setEditing] = useState(() =>
    initialItem
      ? {
          ...blankSubService(),
          ...initialItem,
          gallery: Array.isArray(initialItem.gallery) ? initialItem.gallery : [],
          features: Array.isArray(initialItem.features) ? initialItem.features : []
        }
      : blankSubService(defaultServiceId)
  );
  const [featuresText, setFeaturesText] = useState(() =>
    (Array.isArray(initialItem?.features) ? initialItem.features : []).join("\n")
  );
  const [galleryText, setGalleryText] = useState(() =>
    (Array.isArray(initialItem?.gallery) ? initialItem.gallery : []).join("\n")
  );
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function save() {
    if (!editing.name.trim()) {
      setError("Sub service name is required");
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
      gallery: galleryText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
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
    setMessage(isNew ? "Sub service created" : "Sub service updated");
    router.refresh();
    if (isNew) {
      router.push(`/admin/sub-services/${data.item.id}`);
      return;
    }
    setEditing((prev) => ({ ...prev, ...data.item }));
    setFeaturesText((data.item.features || []).join("\n"));
    setGalleryText((data.item.gallery || []).join("\n"));
  }

  async function remove() {
    if (!editing.id || !window.confirm("Delete this sub service?")) return;
    setBusy(true);
    setError("");
    const response = await fetch(`/api/cms/sub-services?id=${encodeURIComponent(editing.id)}`, {
      method: "DELETE"
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Delete failed");
      return;
    }
    router.push("/admin/sub-services");
    router.refresh();
  }

  return (
    <article className="cms-card">
      <h2>{editing.id ? "Edit sub service" : "Add sub service"}</h2>
      {message ? <p className="cms-success">{message}</p> : null}
      {error ? <p className="cms-error">{error}</p> : null}
      <div className="cms-form-grid">
        <label className="cms-field">
          Parent service
          <select
            value={editing.serviceId || ""}
            onChange={(event) => setEditing((prev) => ({ ...prev, serviceId: event.target.value }))}
          >
            <option value="">Select service</option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name}
              </option>
            ))}
          </select>
        </label>
        <label className="cms-field">
          Sub service name
          <input
            value={editing.name}
            onChange={(event) => setEditing((prev) => withAutoSlug(prev, event.target.value))}
          />
        </label>
        <label className="cms-field">
          Slug
          <input
            value={editing.slug || ""}
            onChange={(event) => setEditing((prev) => ({ ...prev, slug: event.target.value }))}
            placeholder="auto from name if empty"
          />
        </label>
        <label className="cms-field">
          Description
          <textarea
            rows={5}
            value={editing.description || ""}
            onChange={(event) => setEditing((prev) => ({ ...prev, description: event.target.value }))}
          />
        </label>
        <CmsImageField
          label="Main image"
          value={editing.imageUrl}
          hideUrl
          hideEmpty={!editing.imageUrl}
          onChange={(url) => setEditing((prev) => ({ ...prev, imageUrl: url }))}
          pickerTitle="Choose sub service image"
        />
        <CmsImageField
          label="Add to gallery"
          value=""
          hideUrl
          hideEmpty
          onChange={(url) => {
            if (!url) return;
            setGalleryText((prev) => (prev ? `${prev}\n${url}` : url));
          }}
          pickerTitle="Add gallery image"
        />
        <label className="cms-field">
          Gallery image URLs (one per line)
          <textarea rows={3} value={galleryText} onChange={(event) => setGalleryText(event.target.value)} />
        </label>
        <div className="cms-split-3">
          <label className="cms-field">
            Price
            <input
              value={editing.price || ""}
              onChange={(event) => setEditing((prev) => ({ ...prev, price: event.target.value }))}
            />
          </label>
          <label className="cms-field">
            Estimated duration
            <input
              value={editing.duration || ""}
              onChange={(event) => setEditing((prev) => ({ ...prev, duration: event.target.value }))}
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
          SEO title
          <input
            value={editing.seoTitle || ""}
            onChange={(event) => setEditing((prev) => ({ ...prev, seoTitle: event.target.value }))}
          />
        </label>
        <label className="cms-field">
          SEO description
          <textarea
            rows={2}
            value={editing.seoDescription || ""}
            onChange={(event) => setEditing((prev) => ({ ...prev, seoDescription: event.target.value }))}
          />
        </label>
        <div className="cms-actions">
          <button type="button" className="cms-btn cms-btn-primary" disabled={busy} onClick={save}>
            {busy ? "Saving…" : editing.id ? "Update sub service" : "Create sub service"}
          </button>
          <Link className="cms-btn cms-btn-ghost" href="/admin/sub-services">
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
