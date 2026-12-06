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
    status: "PUBLISHED"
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
  const [statusFilter, setStatusFilter] = useState("ALL");

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  useEffect(() => {
    document.body.classList.toggle("cms-drawer-lock", Boolean(editing));
    return () => document.body.classList.remove("cms-drawer-lock");
  }, [editing]);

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
      return [item.question, item.answer, item.category, item.status].join(" ").toLowerCase().includes(needle);
    });
  }, [items, q, statusFilter]);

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
            <input type="search" placeholder="Search FAQs…" value={q} onChange={(e) => setQ(e.target.value)} />
            <button type="button" className="cms-btn cms-btn-primary" onClick={startCreate}>
              + Add FAQ
            </button>
          </div>
        </div>
        {message ? <p className="cms-success cms-inline-note">{message}</p> : null}
        {error && !editing ? <p className="cms-error cms-inline-note">{error}</p> : null}

        <div className="cms-table-wrap cms-table-wrap-flush">
          <table className="cms-table">
            <thead>
              <tr>
                <th>Question</th>
                <th>Category</th>
                <th>Sort</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <div className="cms-empty">No FAQs found.</div>
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className={editing?.id === item.id ? "is-selected" : undefined}>
                    <td>
                      <strong>{item.question}</strong>
                    </td>
                    <td>{item.category || "general"}</td>
                    <td>{item.sortOrder ?? 0}</td>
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
          <button type="button" className="cms-drawer-scrim" aria-label="Close editor" onClick={() => setEditing(null)} />
          <aside className="cms-drawer" aria-label="FAQ editor">
            <div className="cms-drawer-head">
              <div>
                <p className="cms-kicker">{editing.id ? "Update" : "New"}</p>
                <h2>{editing.id ? "Edit FAQ" : "Add FAQ"}</h2>
              </div>
              <button type="button" className="cms-icon-btn" onClick={() => setEditing(null)} aria-label="Close">
                ×
              </button>
            </div>
            <div className="cms-drawer-body cms-form-grid">
              {error ? <p className="cms-error cms-span-2">{error}</p> : null}
              {message ? <p className="cms-success cms-span-2">{message}</p> : null}
              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Content</p>
                <label className="cms-field">
                  Question
                  <input value={editing.question} onChange={(e) => setEditing((p) => ({ ...p, question: e.target.value }))} />
                </label>
                <label className="cms-field">
                  Answer
                  <textarea rows={6} value={editing.answer} onChange={(e) => setEditing((p) => ({ ...p, answer: e.target.value }))} />
                </label>
              </div>
              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Status</p>
                <div className="cms-split-3">
                  <label className="cms-field">
                    Category
                    <input value={editing.category || ""} onChange={(e) => setEditing((p) => ({ ...p, category: e.target.value }))} />
                  </label>
                  <label className="cms-field">
                    Sort
                    <input type="number" value={editing.sortOrder ?? 0} onChange={(e) => setEditing((p) => ({ ...p, sortOrder: Number(e.target.value) || 0 }))} />
                  </label>
                  <label className="cms-field">
                    Status
                    <select value={editing.status || "DRAFT"} onChange={(e) => setEditing((p) => ({ ...p, status: e.target.value }))}>
                      <option value="DRAFT">DRAFT</option>
                      <option value="PUBLISHED">PUBLISHED</option>
                      <option value="ARCHIVED">ARCHIVED</option>
                    </select>
                  </label>
                </div>
              </div>
            </div>
            <div className="cms-drawer-foot">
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
          </aside>
        </>
      ) : null}
    </div>
  );
}
