"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CmsSeoFields from "@/components/CmsSeoFields";

export default function PagesDesk({ initialItems = [] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => setItems(initialItems), [initialItems]);
  useEffect(() => {
    document.body.classList.toggle("cms-drawer-lock", Boolean(editing));
    return () => document.body.classList.remove("cms-drawer-lock");
  }, [editing]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((item) =>
      [item.title, item.slug, item.seoTitle, item.status].join(" ").toLowerCase().includes(needle)
    );
  }, [items, q]);

  async function save() {
    if (!editing?.id) return;
    if (!editing.title?.trim()) {
      setError("Title is required");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    const response = await fetch("/api/cms/pages", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editing.id,
        title: editing.title,
        slug: editing.slug,
        status: editing.status,
        seoTitle: editing.seoTitle,
        seoDescription: editing.seoDescription,
        h1: editing.h1,
        h2: editing.h2,
        h3: editing.h3,
        canonicalUrl: editing.canonicalUrl,
        noIndex: editing.noIndex,
        schemaJson: editing.schemaJson
      })
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Save failed");
      return;
    }
    setItems((prev) => prev.map((row) => (row.id === data.item.id ? data.item : row)));
    setEditing(data.item);
    setMessage("Page SEO saved");
    router.refresh();
  }

  return (
    <div className="cms-blog-desk">
      <article className="cms-card cms-card-flush">
        <div className="cms-table-toolbar">
          <p className="cms-muted" style={{ margin: 0, fontWeight: 700 }}>
            {filtered.length} page{filtered.length === 1 ? "" : "s"}
          </p>
          <div className="cms-table-toolbar-right">
            <input type="search" placeholder="Search pages…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        {message && !editing ? <p className="cms-success cms-inline-note">{message}</p> : null}
        {error && !editing ? <p className="cms-error cms-inline-note">{error}</p> : null}
        <div className="cms-table-wrap cms-table-wrap-flush">
          <table className="cms-table">
            <thead>
              <tr>
                <th>Page</th>
                <th>SEO title</th>
                <th>Index</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <div className="cms-empty">No pages yet.</div>
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.title}</strong>
                      <div className="cms-muted">/{item.slug}</div>
                    </td>
                    <td>
                      <span className="cms-muted">{item.seoTitle || "—"}</span>
                    </td>
                    <td>
                      <span className={`cms-pill ${item.noIndex ? "warn" : "ok"}`}>
                        {item.noIndex ? "No-index" : "Indexed"}
                      </span>
                    </td>
                    <td>
                      <span className={`cms-pill ${item.status === "PUBLISHED" ? "ok" : "warn"}`}>{item.status}</span>
                    </td>
                    <td>
                      <div className="cms-table-actions">
                        {item.slug === "home" ? (
                          <Link className="cms-btn cms-btn-ghost" style={{ minHeight: 34, padding: "0 10px" }} href="/admin/homepage">
                            Builder
                          </Link>
                        ) : (
                          <a
                            className="cms-btn cms-btn-ghost"
                            style={{ minHeight: 34, padding: "0 10px" }}
                            href={`/${item.slug}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            View
                          </a>
                        )}
                        <button
                          type="button"
                          className="cms-btn cms-btn-ghost"
                          style={{ minHeight: 34, padding: "0 10px" }}
                          onClick={() => {
                            setMessage("");
                            setError("");
                            setEditing({ ...item });
                          }}
                        >
                          SEO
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
          <button type="button" className="cms-drawer-scrim" aria-label="Close" onClick={() => setEditing(null)} />
          <aside className="cms-drawer" aria-label="Page SEO editor">
            <div className="cms-drawer-head">
              <div>
                <p className="cms-kicker">Website page</p>
                <h2>{editing.title || "Page SEO"}</h2>
              </div>
              <button type="button" className="cms-icon-btn" onClick={() => setEditing(null)} aria-label="Close">
                ×
              </button>
            </div>
            <div className="cms-drawer-body cms-form-grid">
              {error ? <p className="cms-error cms-span-2">{error}</p> : null}
              {message ? <p className="cms-success cms-span-2">{message}</p> : null}
              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Page</p>
                <label className="cms-field">
                  Page title
                  <input value={editing.title || ""} onChange={(e) => setEditing((p) => ({ ...p, title: e.target.value }))} />
                </label>
                <label className="cms-field">
                  Status
                  <select value={editing.status || "DRAFT"} onChange={(e) => setEditing((p) => ({ ...p, status: e.target.value }))}>
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="DRAFT">DRAFT</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                </label>
              </div>
              <div className="cms-span-2">
                <CmsSeoFields
                  slugLocked={editing.slug === "home"}
                  slugPrefix="skypc.in/"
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
                  onChange={(next) => setEditing((p) => ({ ...p, ...next }))}
                />
              </div>
            </div>
            <div className="cms-drawer-foot">
              <button type="button" className="cms-btn cms-btn-ghost" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button type="button" className="cms-btn cms-btn-primary" disabled={busy} onClick={save}>
                {busy ? "Saving…" : "Save SEO"}
              </button>
            </div>
          </aside>
        </>
      ) : null}
    </div>
  );
}
