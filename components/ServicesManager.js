"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import MediaPicker from "@/components/MediaPicker";

function blankFlowItem() {
  return {
    id: "",
    name: "",
    image: "",
    issuesText: ""
  };
}

function blankService() {
  return {
    id: "",
    name: "",
    slug: "",
    shortDescription: "",
    fullDescription: "",
    imageUrl: "",
    features: [],
    flowTitle: "",
    brandLabel: "",
    brandsText: "",
    flowItems: [],
    available: true,
    status: "DRAFT",
    sortOrder: 0,
    categoryId: ""
  };
}

function flowEditorState(flow) {
  const section = flow?.sections?.[0];
  const items = Array.isArray(section?.items) ? section.items : Array.isArray(flow?.items) ? flow.items : [];
  return {
    flowTitle: flow?.title || "",
    brandLabel: flow?.brandLabel || "",
    brandsText: Array.isArray(flow?.brands) ? flow.brands.join(", ") : "",
    flowItems: items.map((item, index) => ({
      id: item.id || `item-${index + 1}`,
      name: item.name || "",
      image: item.image || "",
      issuesText: Array.isArray(item.issues)
        ? item.issues.map((issue) => issue.name || issue).join("\n")
        : ""
    }))
  };
}

function buildFlowPayload(editing) {
  const items = (editing.flowItems || [])
    .map((item, index) => {
      const name = String(item.name || "").trim();
      if (!name) return null;
      const id =
        String(item.id || name)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "") || `item-${index + 1}`;
      const issues = String(item.issuesText || "")
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((issueName, issueIndex) => ({
          id:
            issueName
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/(^-|-$)/g, "") || `issue-${issueIndex + 1}`,
          name: issueName
        }));
      return {
        id,
        name,
        icon: id,
        image: item.image || "",
        issues
      };
    })
    .filter(Boolean);

  if (!items.length && !editing.flowTitle && !editing.brandLabel && !editing.brandsText) {
    return null;
  }

  return {
    title: editing.flowTitle || editing.name,
    brandLabel: editing.brandLabel || "Select option",
    brands: String(editing.brandsText || "")
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean),
    sections: [{ title: "Popular issues", items }]
  };
}

export default function ServicesManager({ initialItems = [], categories = [] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [editing, setEditing] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerTarget, setPickerTarget] = useState("service");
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
      flowItems: [blankFlowItem()],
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
      categoryId: item.categoryId || "",
      ...flowEditorState(item.flow)
    });
    setMessage("");
    setError("");
  }

  function updateFlowItem(index, patch) {
    setEditing((prev) => {
      if (!prev) return prev;
      const flowItems = [...(prev.flowItems || [])];
      flowItems[index] = { ...flowItems[index], ...patch };
      return { ...prev, flowItems };
    });
  }

  function addFlowItem() {
    setEditing((prev) =>
      prev
        ? {
            ...prev,
            flowItems: [...(prev.flowItems || []), blankFlowItem()]
          }
        : prev
    );
  }

  function removeFlowItem(index) {
    setEditing((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        flowItems: (prev.flowItems || []).filter((_, itemIndex) => itemIndex !== index)
      };
    });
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
      imageUrl: editing.imageUrl || null,
      flow: buildFlowPayload(editing)
    };
    delete payload.featuresText;
    delete payload.category;
    delete payload.flowTitle;
    delete payload.brandLabel;
    delete payload.brandsText;
    delete payload.flowItems;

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
    setEditing({
      ...data.item,
      features: Array.isArray(data.item.features) ? data.item.features : [],
      categoryId: data.item.categoryId || "",
      ...flowEditorState(data.item.flow)
    });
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
          Published services show on the site. Use Popular issues below to add photo tiles for the Urban booking flow.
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
                <button
                  type="button"
                  className="cms-btn cms-btn-ghost"
                  onClick={() => {
                    setPickerTarget("service");
                    setPickerOpen(true);
                  }}
                >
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

              <div style={{ marginTop: 10, paddingTop: 12, borderTop: "1px solid #e5edf7" }}>
                <h3 style={{ margin: "0 0 8px", fontSize: 15 }}>Urban flow / Popular issues</h3>
                <p className="cms-muted" style={{ margin: "0 0 10px" }}>
                  Add photo tiles customers see after opening this service. Leave empty to keep the default flow.
                </p>
                <label className="cms-field">
                  Flow title
                  <input
                    value={editing.flowTitle || ""}
                    onChange={(event) => setEditing((prev) => ({ ...prev, flowTitle: event.target.value }))}
                    placeholder={editing.name || "Laptop Repair"}
                  />
                </label>
                <label className="cms-field">
                  Brand step label
                  <input
                    value={editing.brandLabel || ""}
                    onChange={(event) => setEditing((prev) => ({ ...prev, brandLabel: event.target.value }))}
                    placeholder="Select brand"
                  />
                </label>
                <label className="cms-field">
                  Brands (comma separated)
                  <input
                    value={editing.brandsText || ""}
                    onChange={(event) => setEditing((prev) => ({ ...prev, brandsText: event.target.value }))}
                    placeholder="Dell, HP, Lenovo, Other"
                  />
                </label>

                {(editing.flowItems || []).map((item, index) => (
                  <div
                    key={`flow-item-${index}`}
                    style={{
                      display: "grid",
                      gap: 8,
                      padding: 12,
                      marginTop: 10,
                      borderRadius: 14,
                      border: "1px solid #e5edf7",
                      background: "#f8fbff"
                    }}
                  >
                    <label className="cms-field">
                      Issue category name
                      <input
                        value={item.name || ""}
                        onChange={(event) => updateFlowItem(index, { name: event.target.value })}
                        placeholder="Screen"
                      />
                    </label>
                    <label className="cms-field">
                      Photo URL
                      <input
                        value={item.image || ""}
                        onChange={(event) => updateFlowItem(index, { image: event.target.value })}
                        placeholder="/images/flow-screen.jpg"
                      />
                    </label>
                    <div className="cms-actions">
                      <button
                        type="button"
                        className="cms-btn cms-btn-ghost"
                        onClick={() => {
                          setPickerTarget(`flow:${index}`);
                          setPickerOpen(true);
                        }}
                      >
                        Choose photo
                      </button>
                      <button
                        type="button"
                        className="cms-btn cms-btn-danger"
                        style={{ minHeight: 34, padding: "0 10px" }}
                        onClick={() => removeFlowItem(index)}
                      >
                        Remove
                      </button>
                    </div>
                    {item.image ? (
                      <img
                        src={item.image}
                        alt=""
                        style={{ width: 72, height: 72, borderRadius: 12, objectFit: "cover" }}
                      />
                    ) : null}
                    <label className="cms-field">
                      Exact issues (one per line)
                      <textarea
                        rows={3}
                        value={item.issuesText || ""}
                        onChange={(event) => updateFlowItem(index, { issuesText: event.target.value })}
                        placeholder={"Cracked / broken screen\nNo display"}
                      />
                    </label>
                  </div>
                ))}

                <div className="cms-actions" style={{ marginTop: 12 }}>
                  <button type="button" className="cms-btn cms-btn-ghost" onClick={addFlowItem}>
                    Add issue category
                  </button>
                </div>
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
        title={pickerTarget === "service" ? "Choose service image" : "Choose issue photo"}
        onClose={() => setPickerOpen(false)}
        onSelect={(asset) => {
          if (pickerTarget === "service") {
            setEditing((prev) => (prev ? { ...prev, imageUrl: asset.url } : prev));
            return;
          }
          if (String(pickerTarget).startsWith("flow:")) {
            const index = Number(String(pickerTarget).split(":")[1]);
            if (Number.isFinite(index)) updateFlowItem(index, { image: asset.url });
          }
        }}
      />
    </div>
  );
}