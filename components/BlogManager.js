"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import CmsImageField from "@/components/CmsImageField";
import CmsSeoFields from "@/components/CmsSeoFields";

function todayInputValue() {
  return new Date().toISOString().slice(0, 10);
}

function blankPost() {
  return {
    id: "",
    title: "",
    slug: "",
    excerpt: "",
    body: "",
    coverImageUrl: "",
    coverAlt: "",
    category: "",
    author: "SKYPC technicians",
    seoTitle: "",
    seoDescription: "",
    h1: "",
    h2: "",
    h3: "",
    canonicalUrl: "",
    noIndex: false,
    schemaJson: "",
    publishedAt: todayInputValue(),
    sortOrder: 0,
    status: "DRAFT"
  };
}

function toDateInput(value) {
  if (!value) return "";
  try {
    return new Date(value).toISOString().slice(0, 10);
  } catch {
    return "";
  }
}

function formatDate(value) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  } catch {
    return "—";
  }
}

export default function BlogManager({ initialItems = [] }) {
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
      draft: items.filter((item) => item.status === "DRAFT").length,
      archived: items.filter((item) => item.status === "ARCHIVED").length
    }),
    [items]
  );

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
      if (!needle) return true;
      return [item.title, item.slug, item.excerpt, item.category, item.author, item.status]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [items, q, statusFilter]);

  function startCreate() {
    setEditing({
      ...blankPost(),
      sortOrder: (items[items.length - 1]?.sortOrder || 0) + 1
    });
    setMessage("");
    setError("");
  }

  function startEdit(item) {
    setEditing({
      ...item,
      publishedAt: toDateInput(item.publishedAt) || todayInputValue()
    });
    setMessage("");
    setError("");
  }

  async function save() {
    if (!editing?.title?.trim()) {
      setError("Title is required");
      return;
    }
    if (!editing?.body?.trim()) {
      setError("Body content is required");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    const isNew = !editing.id;
    const response = await fetch("/api/cms/blog", {
      method: isNew ? "POST" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...editing, publishedAt: editing.publishedAt || null })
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
    setEditing({
      ...data.item,
      publishedAt: toDateInput(data.item.publishedAt) || todayInputValue()
    });
    setMessage(isNew ? "Post published to CMS" : "Post updated");
    router.refresh();
  }

  async function remove(id) {
    if (!window.confirm("Delete this blog post from the site?")) return;
    setBusy(true);
    setError("");
    setMessage("");
    const response = await fetch(`/api/cms/blog?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Delete failed");
      return;
    }
    setItems((prev) => prev.filter((row) => row.id !== id));
    if (editing?.id === id) setEditing(null);
    setMessage("Blog post deleted");
    router.refresh();
  }

  return (
    <div className="cms-blog-desk">
      <div className="cms-stat-row">
        <article className="cms-mini-stat">
          <span>Total posts</span>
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
          <span>Archived</span>
          <strong>{counts.archived}</strong>
        </article>
      </div>

      <article className="cms-card cms-card-flush">
        <div className="cms-table-toolbar">
          <div className="cms-filter-chips" role="tablist" aria-label="Filter by status">
            {[
              ["ALL", `All (${counts.all})`],
              ["PUBLISHED", `Published (${counts.published})`],
              ["DRAFT", `Draft (${counts.draft})`],
              ["ARCHIVED", `Archived (${counts.archived})`]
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
            <input
              type="search"
              placeholder="Search title, category, author…"
              value={q}
              onChange={(event) => setQ(event.target.value)}
            />
            <button type="button" className="cms-btn cms-btn-primary" onClick={startCreate}>
              + New Post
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
                <th>Title</th>
                <th>Author</th>
                <th>Category</th>
                <th>Date</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="cms-empty">No posts match this filter. Add a new guide for the public blog.</div>
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className={editing?.id === item.id ? "is-selected" : undefined}>
                    <td>
                      {item.coverImageUrl ? (
                        <img className="cms-table-thumb cms-table-thumb-round" src={item.coverImageUrl} alt="" />
                      ) : (
                        <span className="cms-table-thumb cms-table-thumb-round" />
                      )}
                    </td>
                    <td>
                      <div className="cms-table-product">
                        <div>
                          <strong>{item.title}</strong>
                          <span>/{item.slug}</span>
                        </div>
                      </div>
                    </td>
                    <td>{item.author || "SKYPC"}</td>
                    <td>{item.category || "—"}</td>
                    <td>{formatDate(item.publishedAt)}</td>
                    <td>
                      <span className={`cms-pill ${item.status === "PUBLISHED" ? "ok" : item.status === "ARCHIVED" ? "muted" : "warn"}`}>
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <div className="cms-table-actions">
                        {item.status === "PUBLISHED" ? (
                          <a
                            className="cms-btn cms-btn-ghost"
                            style={{ minHeight: 34, padding: "0 10px" }}
                            href={`/blog/${item.slug}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            View
                          </a>
                        ) : null}
                        <button
                          type="button"
                          className="cms-btn cms-btn-ghost"
                          style={{ minHeight: 34, padding: "0 10px" }}
                          onClick={() => startEdit(item)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="cms-btn cms-btn-danger"
                          style={{ minHeight: 34, padding: "0 10px" }}
                          disabled={busy}
                          onClick={() => remove(item.id)}
                        >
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
          <aside className="cms-drawer" aria-label="Blog editor">
            <div className="cms-drawer-head">
              <div>
                <p className="cms-kicker">{editing.id ? "Update post" : "New post"}</p>
                <h2>{editing.id ? "Edit blog post" : "Add blog post"}</h2>
              </div>
              <button type="button" className="cms-icon-btn" onClick={() => setEditing(null)} aria-label="Close">
                ×
              </button>
            </div>
            <div className="cms-drawer-body cms-form-grid">
              {error ? <p className="cms-error">{error}</p> : null}
              {message ? <p className="cms-success">{message}</p> : null}
              <label className="cms-field">
                Title
                <input
                  value={editing.title}
                  onChange={(event) => setEditing((prev) => ({ ...prev, title: event.target.value }))}
                />
              </label>
              <label className="cms-field">
                Short excerpt
                <textarea
                  rows={2}
                  value={editing.excerpt || ""}
                  onChange={(event) => setEditing((prev) => ({ ...prev, excerpt: event.target.value }))}
                />
              </label>
              <label className="cms-field">
                Body
                <textarea
                  rows={10}
                  value={editing.body || ""}
                  onChange={(event) => setEditing((prev) => ({ ...prev, body: event.target.value }))}
                  placeholder={"Intro paragraph.\n\n## Heading\n\nMore text.\n\n- Point one\n- Point two"}
                />
              </label>
              <CmsImageField
                label="Cover image"
                value={editing.coverImageUrl}
                onChange={(url) => setEditing((prev) => ({ ...prev, coverImageUrl: url }))}
                showAlt
                altValue={editing.coverAlt || ""}
                onAltChange={(alt) => setEditing((prev) => ({ ...prev, coverAlt: alt }))}
                pickerTitle="Choose blog cover"
              />
              <div className="cms-split-3">
                <label className="cms-field">
                  Category
                  <input
                    value={editing.category || ""}
                    onChange={(event) => setEditing((prev) => ({ ...prev, category: event.target.value }))}
                    placeholder="Laptop / CCTV / Wi-Fi"
                  />
                </label>
                <label className="cms-field">
                  Publish date
                  <input
                    type="date"
                    value={editing.publishedAt || ""}
                    onChange={(event) => setEditing((prev) => ({ ...prev, publishedAt: event.target.value }))}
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
              <div className="cms-split-3">
                <label className="cms-field">
                  Author
                  <input
                    value={editing.author || ""}
                    onChange={(event) => setEditing((prev) => ({ ...prev, author: event.target.value }))}
                  />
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
              </div>
              <div className="cms-span-2">
                <CmsSeoFields
                  slugPrefix="skypc.in/blog/"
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
              </div>
            </div>
            <div className="cms-drawer-foot">
              <button type="button" className="cms-btn cms-btn-primary" disabled={busy} onClick={save}>
                {busy ? "Saving…" : editing.id ? "Update post" : "Create post"}
              </button>
              <button type="button" className="cms-btn cms-btn-ghost" onClick={() => setEditing(null)}>
                Cancel
              </button>
              {editing.id ? (
                <>
                  <a className="cms-btn cms-btn-ghost" href={`/blog/${editing.slug}`} target="_blank" rel="noreferrer">
                    Preview
                  </a>
                  <button
                    type="button"
                    className="cms-btn cms-btn-danger"
                    disabled={busy}
                    onClick={() => remove(editing.id)}
                  >
                    Delete
                  </button>
                </>
              ) : null}
            </div>
          </aside>
        </>
      ) : null}
    </div>
  );
}
