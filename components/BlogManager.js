"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CmsRowActions from "@/components/CmsRowActions";
import { playNotifySound, unlockNotifySound } from "@/lib/notify-sound";

function formatDate(value) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return "—";
  }
}

function statusPillClass(status) {
  const key = String(status || "").toUpperCase();
  if (key === "PUBLISHED") return "ok";
  if (key === "SCHEDULED") return "info";
  if (key === "ARCHIVED") return "muted";
  return "warn";
}

export default function BlogManager({ initialItems = [] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  const counts = useMemo(
    () => ({
      all: items.length,
      published: items.filter((item) => item.status === "PUBLISHED").length,
      draft: items.filter((item) => item.status === "DRAFT").length,
      scheduled: items.filter((item) => item.status === "SCHEDULED").length,
      archived: items.filter((item) => item.status === "ARCHIVED").length
    }),
    [items]
  );

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
      if (!needle) return true;
      return [
        item.title,
        item.slug,
        item.excerpt,
        item.category,
        item.author,
        item.keywords,
        ...(Array.isArray(item.tags) ? item.tags : []),
        item.status
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [items, q, statusFilter]);

  async function reloadList() {
    try {
      const response = await fetch("/api/cms/blog", { headers: { Accept: "application/json" } });
      const data = await response.json();
      if (response.ok && Array.isArray(data.items)) setItems(data.items);
    } catch {
      /* keep local state */
    }
  }

  async function setStatusQuick(item, status) {
    setBusy(true);
    setError("");
    await unlockNotifySound();
    const response = await fetch("/api/cms/blog", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...item,
        status,
        publishedAt:
          status === "PUBLISHED"
            ? item.publishedAt || new Date().toISOString()
            : status === "SCHEDULED"
              ? item.publishedAt || new Date(Date.now() + 3600000).toISOString()
              : item.publishedAt
      })
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Status update failed");
      return;
    }
    setItems((prev) => prev.map((row) => (row.id === data.item.id ? data.item : row)));
    setMessage(`Status → ${data.item.status}`);
    if (status === "PUBLISHED") playNotifySound("book");
    await reloadList();
    router.refresh();
  }

  async function openPreview(item) {
    if (!item?.slug && !item?.id) {
      setError("Save the post once before preview");
      return;
    }
    const response = await fetch("/api/cms/blog/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: item.slug, id: item.id })
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Preview failed");
      return;
    }
    window.open(data.previewUrl, "_blank", "noopener,noreferrer");
  }

  async function remove(id) {
    if (!window.confirm("Delete this blog post from the site?")) return;
    setBusy(true);
    setError("");
    setMessage("");
    await unlockNotifySound();
    const response = await fetch(`/api/cms/blog?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Delete failed");
      return;
    }
    setItems((prev) => prev.filter((row) => row.id !== id));
    setMessage("Blog post deleted");
    playNotifySound("cancel");
    await reloadList();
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
          <span>Scheduled</span>
          <strong>{counts.scheduled}</strong>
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
              ["SCHEDULED", `Scheduled (${counts.scheduled})`],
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
              placeholder="Search title, tags, author…"
              value={q}
              onChange={(event) => setQ(event.target.value)}
            />
            <Link className="cms-btn cms-btn-primary" href="/admin/blog/new">
              + Add blog post
            </Link>
          </div>
        </div>

        {message ? <p className="cms-success cms-inline-note">{message}</p> : null}
        {error ? <p className="cms-error cms-inline-note">{error}</p> : null}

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
                  <tr key={item.id}>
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
                      <span className={`cms-pill ${statusPillClass(item.status)}`}>{item.status}</span>
                    </td>
                    <td>
                      <div className="cms-table-actions">
                        <CmsRowActions
                          disabled={busy}
                          onView={() => openPreview(item)}
                          onEdit={() => router.push(`/admin/blog/${item.id}`)}
                          onDelete={() => remove(item.id)}
                          showConfirm={item.status !== "PUBLISHED"}
                          confirmLabel="Publish"
                          onConfirm={() => setStatusQuick(item, "PUBLISHED")}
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
    </div>
  );
}
