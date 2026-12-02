"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import MediaPicker from "@/components/MediaPicker";

function slugPart(value, fallback) {
  return (
    String(value || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || fallback
  );
}

function blankIssue() {
  return {
    id: "",
    name: "",
    description: "",
    price: ""
  };
}

function blankFlowItem() {
  return {
    id: "",
    name: "",
    image: "",
    issues: [blankIssue()]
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
    flowLead: "",
    brandLabel: "",
    brandsText: "",
    flowItems: [],
    available: true,
    status: "DRAFT",
    sortOrder: 0,
    categoryId: ""
  };
}

function normalizeIssue(issue, issueIndex) {
  if (typeof issue === "string") {
    return {
      id: slugPart(issue, `issue-${issueIndex + 1}`),
      name: issue,
      description: "",
      price: ""
    };
  }
  return {
    id: issue?.id || slugPart(issue?.name, `issue-${issueIndex + 1}`),
    name: issue?.name || "",
    description: issue?.description || "",
    price: issue?.price || ""
  };
}

function flowEditorState(flow) {
  const section = flow?.sections?.[0];
  const items = Array.isArray(section?.items) ? section.items : Array.isArray(flow?.items) ? flow.items : [];
  return {
    flowTitle: flow?.title || "",
    flowLead: flow?.lead || "",
    brandLabel: flow?.brandLabel || "",
    brandsText: Array.isArray(flow?.brands) ? flow.brands.join(", ") : "",
    flowItems: items.map((item, index) => ({
      id: item.id || `item-${index + 1}`,
      name: item.name || "",
      image: item.image || "",
      issues: Array.isArray(item.issues) && item.issues.length
        ? item.issues.map((issue, issueIndex) => normalizeIssue(issue, issueIndex))
        : [blankIssue()]
    }))
  };
}

function buildFlowPayload(editing) {
  const items = (editing.flowItems || [])
    .map((item, index) => {
      const name = String(item.name || "").trim();
      if (!name) return null;
      const id = slugPart(item.id || name, `item-${index + 1}`);
      const issues = (item.issues || [])
        .map((issue, issueIndex) => {
          const issueName = String(issue.name || "").trim();
          if (!issueName) return null;
          return {
            id: slugPart(issue.id || issueName, `issue-${issueIndex + 1}`),
            name: issueName,
            description: String(issue.description || "").trim(),
            price: String(issue.price || "").trim()
          };
        })
        .filter(Boolean);
      return {
        id,
        name,
        icon: id,
        image: item.image || "",
        issues
      };
    })
    .filter(Boolean);

  if (!items.length && !editing.flowTitle && !editing.flowLead && !editing.brandLabel && !editing.brandsText) {
    return null;
  }

  return {
    title: editing.flowTitle || editing.name,
    lead: editing.flowLead || "",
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

  function updateFlowIssue(itemIndex, issueIndex, patch) {
    setEditing((prev) => {
      if (!prev) return prev;
      const flowItems = [...(prev.flowItems || [])];
      const current = { ...(flowItems[itemIndex] || blankFlowItem()) };
      const issues = [...(current.issues || [])];
      issues[issueIndex] = { ...(issues[issueIndex] || blankIssue()), ...patch };
      current.issues = issues;
      flowItems[itemIndex] = current;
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

  function addFlowIssue(itemIndex) {
    setEditing((prev) => {
      if (!prev) return prev;
      const flowItems = [...(prev.flowItems || [])];
      const current = { ...(flowItems[itemIndex] || blankFlowItem()) };
      current.issues = [...(current.issues || []), blankIssue()];
      flowItems[itemIndex] = current;
      return { ...prev, flowItems };
    });
  }

  function removeFlowIssue(itemIndex, issueIndex) {
    setEditing((prev) => {
      if (!prev) return prev;
      const flowItems = [...(prev.flowItems || [])];
      const current = { ...(flowItems[itemIndex] || blankFlowItem()) };
      const nextIssues = (current.issues || []).filter((_, index) => index !== issueIndex);
      current.issues = nextIssues.length ? nextIssues : [blankIssue()];
      flowItems[itemIndex] = current;
      return { ...prev, flowItems };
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
    delete payload.flowLead;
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
          Publish a service, link a category, then manage categories → sub-issues → price & description below. That
          data powers the booking popup on the website.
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
                Category (All services / homepage picker)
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
                <h3 style={{ margin: "0 0 8px", fontSize: 15 }}>Booking flow: categories & prices</h3>
                <p className="cms-muted" style={{ margin: "0 0 10px" }}>
                  Category = Screen / Battery tile. Sub-issue = cracked screen etc. Add price (₹1,999) and short
                  description for each. Leave empty to keep the built-in default flow.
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
                  Flow subtitle / lead
                  <input
                    value={editing.flowLead || ""}
                    onChange={(event) => setEditing((prev) => ({ ...prev, flowLead: event.target.value }))}
                    placeholder="Pick an issue — clear starting price for Jaipur visits"
                  />
                </label>
                <label className="cms-field">
                  Brand / device step label
                  <input
                    value={editing.brandLabel || ""}
                    onChange={(event) => setEditing((prev) => ({ ...prev, brandLabel: event.target.value }))}
                    placeholder="Choose your laptop brand"
                  />
                </label>
                <label className="cms-field">
                  Brands / options (comma separated)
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
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
                      <strong style={{ fontSize: 13 }}>Category {index + 1}</strong>
                      <button
                        type="button"
                        className="cms-btn cms-btn-danger"
                        style={{ minHeight: 34, padding: "0 10px" }}
                        onClick={() => removeFlowItem(index)}
                      >
                        Remove category
                      </button>
                    </div>
                    <label className="cms-field">
                      Category name
                      <input
                        value={item.name || ""}
                        onChange={(event) => updateFlowItem(index, { name: event.target.value })}
                        placeholder="Screen"
                      />
                    </label>
                    <label className="cms-field">
                      Category photo URL
                      <input
                        value={item.image || ""}
                        onChange={(event) => updateFlowItem(index, { image: event.target.value })}
                        placeholder="/images/tiles/flow-screen.jpg"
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
                    </div>
                    {item.image ? (
                      <img
                        src={item.image}
                        alt=""
                        style={{ width: 72, height: 72, borderRadius: 12, objectFit: "cover" }}
                      />
                    ) : null}

                    <div style={{ display: "grid", gap: 10, marginTop: 4 }}>
                      <strong style={{ fontSize: 12, color: "#5b6b7c" }}>Sub-issues / prices</strong>
                      {(item.issues || []).map((issue, issueIndex) => (
                        <div
                          key={`flow-issue-${index}-${issueIndex}`}
                          style={{
                            display: "grid",
                            gap: 8,
                            padding: 10,
                            borderRadius: 12,
                            border: "1px solid #dce7f5",
                            background: "#fff"
                          }}
                        >
                          <label className="cms-field">
                            Sub-issue title
                            <input
                              value={issue.name || ""}
                              onChange={(event) => updateFlowIssue(index, issueIndex, { name: event.target.value })}
                              placeholder="Cracked / broken screen"
                            />
                          </label>
                          <label className="cms-field">
                            Description
                            <textarea
                              rows={2}
                              value={issue.description || ""}
                              onChange={(event) =>
                                updateFlowIssue(index, issueIndex, { description: event.target.value })
                              }
                              placeholder="Cracked glass or LCD. Model-matched panel fitted at your place."
                            />
                          </label>
                          <label className="cms-field">
                            Starting price
                            <input
                              value={issue.price || ""}
                              onChange={(event) => updateFlowIssue(index, issueIndex, { price: event.target.value })}
                              placeholder="₹2,999"
                            />
                          </label>
                          <div className="cms-actions">
                            <button
                              type="button"
                              className="cms-btn cms-btn-danger"
                              style={{ minHeight: 34, padding: "0 10px" }}
                              onClick={() => removeFlowIssue(index, issueIndex)}
                            >
                              Remove sub-issue
                            </button>
                          </div>
                        </div>
                      ))}
                      <button type="button" className="cms-btn cms-btn-ghost" onClick={() => addFlowIssue(index)}>
                        Add sub-issue
                      </button>
                    </div>
                  </div>
                ))}

                <div className="cms-actions" style={{ marginTop: 12 }}>
                  <button type="button" className="cms-btn cms-btn-ghost" onClick={addFlowItem}>
                    Add category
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
        title={pickerTarget === "service" ? "Choose service image" : "Choose category photo"}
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
