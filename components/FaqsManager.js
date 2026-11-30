"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

function blankFaq() {
  return {
    id: "",
    question: "",
    answer: "",
    category: "general",
    sortOrder: 0,
    status: "DRAFT"
  };
}

export default function FaqsManager({ initialItems = [] }) {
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

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((item) =>
      [item.question, item.answer, item.category, item.status].join(" ").toLowerCase().includes(needle)
    );
  }, [items, q]);

  function startCreate() {
    setEditing({
      ...blankFaq(),
      sortOrder: (items[items.length - 1]?.sortOrder || 0) + 1
    });
    setMessage("");
    setError("");
  }

  function startEdit(item) {
    setEditing({ ...item });
    setMessage("");
    setError("");
  }

  async function save() {
    if (!editing?.question?.trim() || !editing?.answer?.trim()) {
      setError("Question and answer are required");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    const isNew = !editing.id;
    const response = await fetch("/api/cms/faqs", {
      method: isNew ? "POST" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing)
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Save failed");
      return;
    }
    setItems((prev) => {
      if (isNew) return [...prev, data.item].sort((a, b) => a.sortOrder - b.sortOrder);
      return prev.map((row) => (row.id === data.item.id ? data.item : row));
    });
    setEditing(data.item);
    setMessage(isNew ? "FAQ created" : "FAQ updated");
    router.refresh();
  }

  async function remove(id) {
    if (!window.confirm("Delete this FAQ?")) return;
    setBusy(true);
    setError("");
    setMessage("");
    const response = await fetch(`/api/cms/faqs?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Delete failed");
      return;
    }
    setItems((prev) => prev.filter((row) => row.id !== id));
    if (editing?.id === id) setEditing(null);
    setMessage("FAQ deleted");
    router.refresh();
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <article className="cms-card">
        <div className="cms-media-toolbar">
          <input type="search" placeholder="Search FAQs…" value={q} onChange={(event) => setQ(event.target.value)} />
          <button type="button" className="cms-btn cms-btn-primary" onClick={startCreate}>
            Add FAQ
          </button>
        </div>
        <p className="cms-muted" style={{ margin: "10px 0 0" }}>
          Published FAQs replace the public `/faqs` accordion list.
        </p>
        {message ? <p className="cms-success" style={{ marginTop: 12 }}>{message}</p> : null}
        {error ? <p className="cms-error" style={{ marginTop: 12 }}>{error}</p> : null}
      </article>

      <div className="cms-grid">
        <article className="cms-card">
          <h2>Questions ({filtered.length})</h2>
          {filtered.length === 0 ? (
            <div className="cms-empty">No FAQs yet. Add the first question.</div>
          ) : (
            <ul className="cms-list">
              {filtered.map((item) => (
                <li key={item.id} style={editing?.id === item.id ? { borderColor: "#7eabf3", background: "#eef5ff" } : undefined}>
                  <button type="button" className="cms-catalog-btn" onClick={() => startEdit(item)}>
                    <strong>{item.question}</strong>
                    <br />
                    <span className="cms-muted">{item.category || "general"}</span>
                  </button>
                  <div className="cms-actions">
                    <span className={`cms-pill ${item.status === "PUBLISHED" ? "ok" : "warn"}`}>{item.status}</span>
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
          )}
        </article>

        <article className="cms-card">
          <h2>{editing?.id ? "Update FAQ" : editing ? "Add FAQ" : "Editor"}</h2>
          {!editing ? (
            <div className="cms-empty">Select a FAQ to update, or click Add FAQ.</div>
          ) : (
            <div style={{ display: "grid", gap: 4 }}>
              <label className="cms-field">
                Question
                <input
                  value={editing.question}
                  onChange={(event) => setEditing((prev) => ({ ...prev, question: event.target.value }))}
                />
              </label>
              <label className="cms-field">
                Answer
                <textarea
                  rows={5}
                  value={editing.answer}
                  onChange={(event) => setEditing((prev) => ({ ...prev, answer: event.target.value }))}
                />
              </label>
              <div className="cms-split-3">
                <label className="cms-field">
                  Category
                  <input
                    value={editing.category || ""}
                    onChange={(event) => setEditing((prev) => ({ ...prev, category: event.target.value }))}
                    placeholder="general / laptop / amc"
                  />
                </label>
                <label className="cms-field">
                  Sort
                  <input
                    type="number"
                    value={editing.sortOrder ?? 0}
                    onChange={(event) => setEditing((prev) => ({ ...prev, sortOrder: Number(event.target.value) || 0 }))}
                  />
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
    </div>
  );
}
