"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import CmsImageField from "@/components/CmsImageField";
import CmsSeoFields from "@/components/CmsSeoFields";
import CmsStatusRow from "@/components/CmsStatusRow";
import CmsUploadStatus from "@/components/CmsUploadStatus";
import MediaPicker from "@/components/MediaPicker";
import { ACCEPT_IMAGES, ACCEPT_VIDEOS, isVideoFile, uploadMediaFile } from "@/lib/media-client";
import { bodyToHtml } from "@/lib/blog-body";

function slugifyClient(input) {
  return String(input || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function nowDateTimeLocal() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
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
    tags: [],
    keywords: "",
    seoTitle: "",
    seoDescription: "",
    h1: "",
    h2: "",
    h3: "",
    canonicalUrl: "",
    noIndex: false,
    schemaJson: "",
    publishedAt: nowDateTimeLocal(),
    sortOrder: 0,
    status: "DRAFT",
    slugLocked: false
  };
}

function tagsToInput(tags) {
  return Array.isArray(tags) ? tags.join(", ") : String(tags || "");
}

function toDateTimeLocal(value) {
  if (!value) return "";
  try {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "";
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  } catch {
    return "";
  }
}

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

function countBodyMedia(body) {
  const text = String(body || "");
  const photos = (text.match(/^!\[[^\]]*\]\([^)\s]+(?:\s+=\d+x\d+)?\)\s*$/gm) || []).length;
  const videos = (text.match(/^!video\[[^\]]*\]\([^)\s]+\)\s*$/gim) || []).length;
  return { photos, videos };
}

export default function BlogManager({ initialItems = [] }) {
  const router = useRouter();
  const bodyRef = useRef(null);
  const photoInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const [items, setItems] = useState(initialItems);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [bodyUploadStatus, setBodyUploadStatus] = useState("");
  const [bodyUploadName, setBodyUploadName] = useState("");
  const [bodyUploadMessage, setBodyUploadMessage] = useState("");
  const [bodyUploadPreview, setBodyUploadPreview] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [bodyPickerOpen, setBodyPickerOpen] = useState(false);
  const [bodyTab, setBodyTab] = useState("write");
  const [videoOpen, setVideoOpen] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [videoCaption, setVideoCaption] = useState("");
  const [imageSizeOpen, setImageSizeOpen] = useState(false);
  const [pendingImage, setPendingImage] = useState({ url: "", alt: "" });
  const [imageWidth, setImageWidth] = useState("");
  const [imageHeight, setImageHeight] = useState("");
  const [linkSuggestions, setLinkSuggestions] = useState([]);
  const [linksBusy, setLinksBusy] = useState(false);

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
      scheduled: items.filter((item) => item.status === "SCHEDULED").length,
      archived: items.filter((item) => item.status === "ARCHIVED").length
    }),
    [items]
  );

  const mediaCounts = useMemo(() => countBodyMedia(editing?.body), [editing?.body]);

  const bodyStats = useMemo(() => {
    const text = String(editing?.body || "").trim();
    if (!text) return { words: 0, chars: 0 };
    const words = text.split(/\s+/).filter(Boolean).length;
    return { words, chars: text.length };
  }, [editing?.body]);

  const bodyPreviewHtml = useMemo(() => bodyToHtml(editing?.body || ""), [editing?.body]);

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

  function startCreate() {
    setEditing({
      ...blankPost(),
      sortOrder: (items[items.length - 1]?.sortOrder || 0) + 1
    });
    setBodyTab("write");
    setLinkSuggestions([]);
    setMessage("");
    setError("");
  }

  function startEdit(item) {
    setEditing({
      ...blankPost(),
      ...item,
      tags: Array.isArray(item.tags) ? item.tags : [],
      keywords: item.keywords || "",
      publishedAt: toDateTimeLocal(item.publishedAt) || nowDateTimeLocal(),
      slugLocked: Boolean(item.slug)
    });
    setBodyTab("write");
    setLinkSuggestions([]);
    setMessage("");
    setError("");
  }

  function onTitleChange(title) {
    setEditing((prev) => {
      if (!prev) return prev;
      const next = { ...prev, title };
      if (!prev.slugLocked) next.slug = slugifyClient(title);
      if (!prev.seoTitle) next.seoTitle = title;
      if (!prev.coverAlt && prev.coverImageUrl) next.coverAlt = title;
      return next;
    });
  }

  function insertAtCursor(snippet, { wrap = true } = {}) {
    const field = bodyRef.current;
    const current = editing?.body || "";
    const chunk = wrap ? `\n\n${snippet}\n\n` : snippet;
    if (!field) {
      setEditing((prev) => ({ ...prev, body: wrap ? `${current.trimEnd()}${chunk}` : `${current}${chunk}` }));
      return;
    }
    const start = field.selectionStart ?? current.length;
    const end = field.selectionEnd ?? current.length;
    const next = `${current.slice(0, start)}${chunk}${current.slice(end)}`;
    setEditing((prev) => ({ ...prev, body: next }));
    requestAnimationFrame(() => {
      field.focus();
      const pos = start + chunk.length;
      field.setSelectionRange(pos, pos);
    });
  }

  /** Insert format at the start of the current line (or after a blank line for blocks). */
  function insertFormat(kind) {
    setBodyTab("write");
    const field = bodyRef.current;
    const current = editing?.body || "";
    if (!field) {
      if (kind === "h2") insertAtCursor("## Heading");
      else if (kind === "h3") insertAtCursor("### Subheading");
      else if (kind === "bullet") insertAtCursor("- Point one\n- Point two");
      else if (kind === "para") insertAtCursor("\n\n", { wrap: false });
      return;
    }

    const start = field.selectionStart ?? current.length;
    const lineStart = current.lastIndexOf("\n", Math.max(0, start - 1)) + 1;

    if (kind === "para") {
      insertAtCursor("\n\n", { wrap: false });
      return;
    }

    let prefix = "";
    let placeholder = "";
    if (kind === "h2") {
      prefix = "## ";
      placeholder = "Heading";
    } else if (kind === "h3") {
      prefix = "### ";
      placeholder = "Subheading";
    } else if (kind === "bullet") {
      prefix = "- ";
      placeholder = "List item";
    } else {
      return;
    }

    const lineEnd = current.indexOf("\n", start);
    const end = lineEnd === -1 ? current.length : lineEnd;
    const lineText = current.slice(lineStart, end);
    const needsBlankBefore = lineStart > 0 && current[lineStart - 1] !== "\n" && current.slice(Math.max(0, lineStart - 2), lineStart) !== "\n\n";
    const insert = lineText.trim()
      ? `${needsBlankBefore ? "\n\n" : ""}${prefix}`
      : `${needsBlankBefore ? "\n\n" : ""}${prefix}${placeholder}`;
    const at = lineText.trim() ? start : lineStart;
    const next = `${current.slice(0, at)}${insert}${current.slice(at)}`;
    setEditing((prev) => ({ ...prev, body: next }));
    requestAnimationFrame(() => {
      field.focus();
      const caret = at + insert.length;
      field.setSelectionRange(caret, caret);
    });
  }

  function insertBodyMedia(asset) {
    const url = asset?.url || "";
    if (!url) return;
    const caption = String(asset.alt || editing?.title || "Blog media").trim();
    const video = asset.isVideo || isVideoFile(asset.mimeType || asset.url);
    if (video) {
      insertAtCursor(`!video[${caption}](${url})`);
      setBodyPickerOpen(false);
      setMessage("Video inserted into body");
      return;
    }
    setPendingImage({ url, alt: caption });
    setImageWidth("");
    setImageHeight("");
    setImageSizeOpen(true);
    setBodyPickerOpen(false);
  }

  function confirmImageInsert({ width, height } = {}) {
    const url = pendingImage.url;
    if (!url) return;
    const caption = String(pendingImage.alt || "Blog image").trim();
    const w = Number(width !== undefined ? width : imageWidth);
    const h = Number(height !== undefined ? height : imageHeight);
    const size =
      Number.isFinite(w) && w > 0 && Number.isFinite(h) && h > 0 ? ` =${Math.round(w)}x${Math.round(h)}` : "";
    insertAtCursor(`![${caption}](${url}${size})`);
    setImageSizeOpen(false);
    setPendingImage({ url: "", alt: "" });
    setImageWidth("");
    setImageHeight("");
    setMessage(size ? `Photo inserted (${Math.round(w)}×${Math.round(h)})` : "Photo inserted into body");
  }

  async function uploadBodyFile(event, kind = "image") {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const asVideo = kind === "video" || isVideoFile(file);
    setBodyUploadStatus("uploading");
    setBodyUploadName(file.name);
    setBodyUploadMessage(asVideo ? "Uploading video — this can take a minute…" : "Uploading photo…");
    setBodyUploadPreview("");
    setError("");
    try {
      const asset = await uploadMediaFile(file, { alt: editing?.title || "" });
      insertBodyMedia(asset);
      setBodyUploadStatus("done");
      setBodyUploadName(asset.filename || file.name);
      setBodyUploadPreview(asset.url || "");
      setBodyUploadMessage(asset.isVideo ? "Video uploaded and inserted into body" : "Photo uploaded and inserted into body");
      setVideoOpen(false);
      window.setTimeout(() => setBodyUploadStatus(""), 2800);
    } catch (err) {
      setBodyUploadStatus("error");
      setBodyUploadMessage(err?.message || "Network error — try again");
      setError(err?.message || "Network error — try again");
    }
  }

  const uploadingBody = bodyUploadStatus === "uploading";

  function openVideoModal() {
    setVideoUrl("");
    setVideoCaption(editing?.title || "");
    setVideoOpen(true);
  }

  function confirmVideoInsert() {
    const url = videoUrl.trim();
    if (!url) {
      setError("Paste a YouTube, Vimeo, or .mp4 URL");
      return;
    }
    insertAtCursor(`!video[${(videoCaption || "").trim()}](${url})`);
    setVideoOpen(false);
    setMessage("Video inserted into body");
  }

  async function save(override = {}) {
    if (!editing?.title?.trim()) {
      setError("Title is required");
      return null;
    }
    if (!editing?.body?.trim()) {
      setError("Body content is required");
      return null;
    }
    setBusy(true);
    setError("");
    setMessage("");
    const isNew = !editing.id;
    const payload = {
      ...editing,
      ...override,
      slug: editing.slug || slugifyClient(editing.title),
      coverAlt: editing.coverAlt || editing.title,
      publishedAt: (override.publishedAt ?? editing.publishedAt) || null
    };
    const response = await fetch("/api/cms/blog", {
      method: isNew ? "POST" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Save failed");
      return null;
    }
    setItems((prev) => {
      if (isNew) return [data.item, ...prev];
      return prev.map((row) => (row.id === data.item.id ? data.item : row));
    });
    setEditing({
      ...blankPost(),
      ...data.item,
      tags: Array.isArray(data.item.tags) ? data.item.tags : [],
      publishedAt: toDateTimeLocal(data.item.publishedAt) || nowDateTimeLocal(),
      slugLocked: true
    });
    const label =
      data.item.status === "PUBLISHED"
        ? "Published live on /blog"
        : data.item.status === "SCHEDULED"
          ? "Scheduled — will auto-publish at set time"
          : data.item.status === "ARCHIVED"
            ? "Unpublished (archived)"
            : "Draft saved";
    setMessage(label);
    router.refresh();
    return data.item;
  }

  async function setStatusQuick(item, status) {
    setBusy(true);
    setError("");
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
    if (editing?.id === data.item.id) {
      setEditing({
        ...blankPost(),
        ...data.item,
        tags: Array.isArray(data.item.tags) ? data.item.tags : [],
        publishedAt: toDateTimeLocal(data.item.publishedAt) || nowDateTimeLocal(),
        slugLocked: true
      });
    }
    setMessage(`Status → ${data.item.status}`);
    router.refresh();
  }

  async function openPreview(item = editing) {
    if (!item?.slug && !item?.id) {
      setError("Save the post once before preview");
      return;
    }
    const saved = item.id ? item : await save({ status: item.status || "DRAFT" });
    if (!saved?.slug) return;
    const response = await fetch("/api/cms/blog/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: saved.slug, id: saved.id })
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Preview failed");
      return;
    }
    window.open(data.previewUrl, "_blank", "noopener,noreferrer");
  }

  async function loadLinkSuggestions() {
    if (!editing) return;
    setLinksBusy(true);
    try {
      const response = await fetch("/api/cms/blog/link-suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editing.title,
          body: editing.body,
          tags: editing.tags,
          category: editing.category,
          excludeSlug: editing.slug
        })
      });
      const data = await response.json();
      setLinkSuggestions(Array.isArray(data.items) ? data.items : []);
    } catch {
      setLinkSuggestions([]);
    } finally {
      setLinksBusy(false);
    }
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
            <button type="button" className="cms-btn cms-btn-primary" onClick={startCreate}>
              + Add blog post
            </button>
          </div>
        </div>

        {message && !editing ? <p className="cms-success cms-inline-note">{message}</p> : null}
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
                      <span className={`cms-pill ${statusPillClass(item.status)}`}>{item.status}</span>
                    </td>
                    <td>
                      <div className="cms-table-actions">
                        <button
                          type="button"
                          className="cms-btn cms-btn-ghost"
                          style={{ minHeight: 34, padding: "0 10px" }}
                          onClick={() => openPreview(item)}
                        >
                          Preview
                        </button>
                        {item.status !== "PUBLISHED" ? (
                          <button
                            type="button"
                            className="cms-btn cms-btn-primary"
                            style={{ minHeight: 34, padding: "0 10px" }}
                            disabled={busy}
                            onClick={() => setStatusQuick(item, "PUBLISHED")}
                          >
                            Publish
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="cms-btn cms-btn-ghost"
                            style={{ minHeight: 34, padding: "0 10px" }}
                            disabled={busy}
                            onClick={() => setStatusQuick(item, "DRAFT")}
                          >
                            Unpublish
                          </button>
                        )}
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

      <MediaPicker
        open={bodyPickerOpen}
        title="Insert media into article"
        onClose={() => setBodyPickerOpen(false)}
        onSelect={insertBodyMedia}
      />

      {imageSizeOpen ? (
        <div className="cms-modal-backdrop" role="dialog" aria-modal="true" aria-label="Image size">
          <div className="cms-modal cms-modal-sm">
            <div className="cms-modal-head">
              <div>
                <h2 style={{ margin: 0 }}>Set image size</h2>
                <p className="cms-muted" style={{ margin: "6px 0 0" }}>
                  Optional width × height (px). Leave blank for full article width.
                </p>
              </div>
              <button
                type="button"
                className="cms-btn cms-btn-ghost"
                onClick={() => {
                  setImageSizeOpen(false);
                  setPendingImage({ url: "", alt: "" });
                }}
              >
                Close
              </button>
            </div>
            {pendingImage.url ? (
              <div className="cms-blog-size-preview">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pendingImage.url} alt={pendingImage.alt || "Preview"} />
              </div>
            ) : null}
            <div className="cms-form-grid">
              <label className="cms-field">
                Width (px)
                <input
                  type="number"
                  min="40"
                  max="1600"
                  value={imageWidth}
                  onChange={(e) => setImageWidth(e.target.value)}
                  placeholder="e.g. 640"
                />
              </label>
              <label className="cms-field">
                Height (px)
                <input
                  type="number"
                  min="40"
                  max="1200"
                  value={imageHeight}
                  onChange={(e) => setImageHeight(e.target.value)}
                  placeholder="e.g. 360"
                />
              </label>
              <label className="cms-field cms-span-2">
                Caption
                <input
                  value={pendingImage.alt}
                  onChange={(e) => setPendingImage((prev) => ({ ...prev, alt: e.target.value }))}
                  placeholder="Alt text / caption"
                />
              </label>
            </div>
            <div className="cms-actions" style={{ marginTop: 16, justifyContent: "flex-end" }}>
              <button
                type="button"
                className="cms-btn cms-btn-ghost"
                onClick={() => confirmImageInsert({ width: "", height: "" })}
              >
                Full width
              </button>
              <button type="button" className="cms-btn cms-btn-primary" onClick={() => confirmImageInsert()}>
                Insert photo
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {videoOpen ? (
        <div className="cms-modal-backdrop" role="dialog" aria-modal="true" aria-label="Insert video">
          <div className={`cms-modal cms-modal-sm${uploadingBody ? " is-uploading" : ""}`}>
            <div className="cms-modal-head">
              <div>
                <h2 style={{ margin: 0 }}>Insert video link</h2>
                <p className="cms-muted" style={{ margin: "6px 0 0" }}>
                  Paste a YouTube, Vimeo, or direct .mp4 link. To upload a file, use Upload video.
                </p>
              </div>
              <button type="button" className="cms-btn cms-btn-ghost" onClick={() => setVideoOpen(false)} disabled={uploadingBody}>
                Close
              </button>
            </div>
            <CmsUploadStatus
              status={bodyUploadStatus}
              fileName={bodyUploadName}
              message={bodyUploadMessage}
              previewUrl=""
            />
            <div className="cms-form-grid">
              <label className="cms-field cms-span-2">
                Video URL
                <input
                  autoFocus
                  value={videoUrl}
                  disabled={uploadingBody}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=… or https://….mp4"
                />
              </label>
              <label className="cms-field cms-span-2">
                Caption (optional)
                <input
                  value={videoCaption}
                  disabled={uploadingBody}
                  onChange={(e) => setVideoCaption(e.target.value)}
                  placeholder="Doorstep laptop repair visit"
                />
              </label>
            </div>
            <div className="cms-actions" style={{ marginTop: 16, justifyContent: "flex-end" }}>
              <button type="button" className="cms-btn cms-btn-ghost" onClick={() => setVideoOpen(false)} disabled={uploadingBody}>
                Cancel
              </button>
              <button type="button" className="cms-btn cms-btn-primary" onClick={confirmVideoInsert} disabled={uploadingBody}>
                Insert URL into body
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {editing ? (
        <>
          <button type="button" className="cms-drawer-scrim" aria-label="Close editor" onClick={() => setEditing(null)} />
          <aside className="cms-drawer cms-drawer-wide" aria-label="Blog editor">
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
              {error ? <p className="cms-error cms-span-2">{error}</p> : null}
              {message ? <p className="cms-success cms-span-2">{message}</p> : null}

              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Basics</p>
                <div className="cms-form-grid" style={{ marginTop: 8 }}>
                  <label className="cms-field cms-span-2">
                    Title
                    <input
                      value={editing.title}
                      onChange={(event) => onTitleChange(event.target.value)}
                      placeholder="Doorstep laptop repair in Durgapura, Jaipur"
                    />
                  </label>
                  <label className="cms-field cms-span-2">
                    Short excerpt
                    <textarea
                      rows={2}
                      value={editing.excerpt || ""}
                      onChange={(event) => setEditing((prev) => ({ ...prev, excerpt: event.target.value }))}
                      placeholder="One or two lines shown on the blog list card"
                    />
                  </label>
                </div>
              </div>

              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Article body</p>
                <p className="cms-form-hint">
                  Blank line = naya paragraph · <code>##</code> = heading · photos/videos body ke beech insert ho jaate hain.
                </p>

                <div className="cms-body-desk">
                  <div className="cms-body-desk-top">
                    <div className="cms-body-tabs" role="tablist" aria-label="Body editor">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={bodyTab === "write"}
                        className={`cms-body-tab${bodyTab === "write" ? " is-active" : ""}`}
                        onClick={() => setBodyTab("write")}
                      >
                        Write
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={bodyTab === "preview"}
                        className={`cms-body-tab${bodyTab === "preview" ? " is-active" : ""}`}
                        onClick={() => setBodyTab("preview")}
                      >
                        Preview
                      </button>
                    </div>
                    <span className="cms-body-media-pills">
                      <span className="cms-pill muted">{mediaCounts.photos} photo{mediaCounts.photos === 1 ? "" : "s"}</span>
                      <span className="cms-pill muted">{mediaCounts.videos} video{mediaCounts.videos === 1 ? "" : "s"}</span>
                    </span>
                  </div>

                  {bodyTab === "write" ? (
                    <>
                      <div className="cms-body-toolbar">
                        <div className="cms-body-format" role="group" aria-label="Format">
                          <button type="button" className="cms-body-chip" disabled={uploadingBody} onClick={() => insertFormat("h2")}>
                            Heading
                          </button>
                          <button type="button" className="cms-body-chip" disabled={uploadingBody} onClick={() => insertFormat("h3")}>
                            Subheading
                          </button>
                          <button type="button" className="cms-body-chip" disabled={uploadingBody} onClick={() => insertFormat("bullet")}>
                            Bullet
                          </button>
                          <button type="button" className="cms-body-chip" disabled={uploadingBody} onClick={() => insertFormat("para")}>
                            New paragraph
                          </button>
                        </div>
                        <div className="cms-body-media-actions">
                          <button
                            type="button"
                            className="cms-btn cms-btn-primary"
                            style={{ minHeight: 34 }}
                            disabled={uploadingBody}
                            onClick={() => photoInputRef.current?.click()}
                          >
                            {uploadingBody ? "Uploading…" : "Upload photo"}
                          </button>
                          <input
                            ref={photoInputRef}
                            type="file"
                            accept={ACCEPT_IMAGES}
                            hidden
                            disabled={uploadingBody}
                            onChange={(event) => uploadBodyFile(event, "image")}
                          />
                          <button
                            type="button"
                            className="cms-btn cms-btn-primary"
                            style={{ minHeight: 34 }}
                            disabled={uploadingBody}
                            onClick={() => videoInputRef.current?.click()}
                          >
                            Upload video
                          </button>
                          <input
                            ref={videoInputRef}
                            type="file"
                            accept={ACCEPT_VIDEOS}
                            hidden
                            disabled={uploadingBody}
                            onChange={(event) => uploadBodyFile(event, "video")}
                          />
                          <button
                            type="button"
                            className="cms-btn cms-btn-ghost"
                            style={{ minHeight: 34 }}
                            disabled={uploadingBody}
                            onClick={() => setBodyPickerOpen(true)}
                          >
                            Library
                          </button>
                          <button
                            type="button"
                            className="cms-btn cms-btn-ghost"
                            style={{ minHeight: 34 }}
                            disabled={uploadingBody}
                            onClick={openVideoModal}
                          >
                            Video link
                          </button>
                        </div>
                      </div>

                      <CmsUploadStatus
                        status={bodyUploadStatus}
                        fileName={bodyUploadName}
                        message={bodyUploadMessage}
                        previewUrl={bodyUploadPreview}
                      />

                      <textarea
                        ref={bodyRef}
                        className="cms-body-editor"
                        rows={20}
                        value={editing.body || ""}
                        disabled={uploadingBody}
                        onChange={(event) => setEditing((prev) => ({ ...prev, body: event.target.value }))}
                        placeholder={
                          "Start with an intro paragraph.\n\n## What we check on the visit\n\nExplain the steps.\n\nUpload a photo with the button above.\n\n## After the repair\n\n- Point one\n- Point two"
                        }
                        aria-label="Article body"
                      />
                    </>
                  ) : (
                    <div className="cms-body-preview-wrap">
                      {bodyPreviewHtml ? (
                        <div className="cms-body-preview" dangerouslySetInnerHTML={{ __html: bodyPreviewHtml }} />
                      ) : (
                        <p className="cms-muted" style={{ margin: 0 }}>
                          Abhi kuch nahi — Write tab mein likho, yahan preview dikhega.
                        </p>
                      )}
                    </div>
                  )}

                  <div className="cms-body-desk-foot">
                    <span>
                      {bodyStats.words} word{bodyStats.words === 1 ? "" : "s"} · {bodyStats.chars} characters
                    </span>
                    {bodyTab === "write" ? (
                      <button type="button" className="cms-body-foot-link" onClick={() => setBodyTab("preview")}>
                        Check preview →
                      </button>
                    ) : (
                      <button type="button" className="cms-body-foot-link" onClick={() => setBodyTab("write")}>
                        ← Back to write
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Cover & publish</p>
                <div className="cms-form-grid" style={{ marginTop: 8 }}>
                  <div className="cms-span-2">
                    <CmsImageField
                      label="Cover image"
                      value={editing.coverImageUrl}
                      hideUrl
                      hideEmpty={!editing.coverImageUrl}
                      onChange={(url) =>
                        setEditing((prev) => ({
                          ...prev,
                          coverImageUrl: url,
                          coverAlt: prev.coverAlt || prev.title || ""
                        }))
                      }
                      showAlt
                      altValue={editing.coverAlt || ""}
                      onAltChange={(alt) => setEditing((prev) => ({ ...prev, coverAlt: alt }))}
                      pickerTitle="Choose blog cover"
                    />
                    <p className="cms-form-hint" style={{ marginTop: 8 }}>
                      Featured image alt text is required for SEO. Uploads are optimized on the server when using FormData media upload.
                    </p>
                  </div>
                  <label className="cms-field">
                    Category
                    <input
                      value={editing.category || ""}
                      onChange={(event) => setEditing((prev) => ({ ...prev, category: event.target.value }))}
                      placeholder="Laptop / CCTV / Wi-Fi"
                    />
                  </label>
                  <label className="cms-field">
                    Publish at
                    <input
                      type="datetime-local"
                      value={editing.publishedAt || ""}
                      onChange={(event) => setEditing((prev) => ({ ...prev, publishedAt: event.target.value }))}
                    />
                  </label>
                  <div className="cms-span-2">
                    <CmsStatusRow
                      status={editing.status || "DRAFT"}
                      onStatusChange={(status) => setEditing((prev) => ({ ...prev, status }))}
                      options={[
                        { value: "DRAFT", label: "DRAFT" },
                        { value: "PUBLISHED", label: "PUBLISHED" },
                        { value: "SCHEDULED", label: "SCHEDULED" },
                        { value: "ARCHIVED", label: "ARCHIVED" }
                      ]}
                      flags={[
                        {
                          key: "live",
                          label: "Live",
                          checked: String(editing.status || "").toUpperCase() === "PUBLISHED",
                          onChange: (on) =>
                            setEditing((prev) => ({ ...prev, status: on ? "PUBLISHED" : "DRAFT" }))
                        }
                      ]}
                    />
                    <p className="cms-form-hint" style={{ marginTop: 8 }}>
                      SCHEDULED uses “Publish at”. Cron publishes due posts every 5 minutes.
                    </p>
                  </div>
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
                  <label className="cms-field cms-span-2">
                    Tags
                    <input
                      value={tagsToInput(editing.tags)}
                      onChange={(event) =>
                        setEditing((prev) => ({
                          ...prev,
                          tags: event.target.value
                            .split(",")
                            .map((tag) => tag.trim())
                            .filter(Boolean)
                        }))
                      }
                      placeholder="laptop repair, Jaipur, screen replacement"
                    />
                  </label>
                  <label className="cms-field cms-span-2">
                    Keywords
                    <input
                      value={editing.keywords || ""}
                      onChange={(event) => setEditing((prev) => ({ ...prev, keywords: event.target.value }))}
                      placeholder="laptop repair durgapura, doorstep laptop service jaipur"
                    />
                  </label>
                </div>
              </div>

              <div className="cms-form-section cms-span-2">
                <p className="cms-form-section-title">Internal link suggestions</p>
                <p className="cms-form-hint">Insert related blog/service links into the article body.</p>
                <div className="cms-actions" style={{ marginTop: 8, justifyContent: "flex-start" }}>
                  <button type="button" className="cms-btn cms-btn-ghost" disabled={linksBusy} onClick={loadLinkSuggestions}>
                    {linksBusy ? "Finding…" : "Suggest links"}
                  </button>
                </div>
                {linkSuggestions.length ? (
                  <ul className="cms-bell-list" style={{ marginTop: 10 }}>
                    {linkSuggestions.map((item) => (
                      <li key={`${item.type}-${item.href}`}>
                        <strong>
                          {item.meta}: {item.title}
                        </strong>
                        <span>{item.href}</span>
                        <button
                          type="button"
                          className="cms-btn cms-btn-ghost"
                          style={{ minHeight: 30, marginTop: 6, padding: "0 10px" }}
                          onClick={() => {
                            setBodyTab("write");
                            insertAtCursor(item.markdown);
                            setMessage(`Inserted link: ${item.title}`);
                          }}
                        >
                          Insert into body
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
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
                  onChange={(next) =>
                    setEditing((prev) => ({
                      ...prev,
                      ...next,
                      slugLocked: next.slug !== undefined ? true : prev.slugLocked
                    }))
                  }
                />
              </div>
            </div>
            <div className="cms-drawer-foot">
              <button
                type="button"
                className="cms-btn cms-btn-primary"
                disabled={busy}
                onClick={() => save({ status: "PUBLISHED", publishedAt: editing.publishedAt || nowDateTimeLocal() })}
              >
                {busy ? "Saving…" : "Publish"}
              </button>
              <button
                type="button"
                className="cms-btn cms-btn-ghost"
                disabled={busy}
                onClick={() => save({ status: "SCHEDULED" })}
              >
                Schedule
              </button>
              <button
                type="button"
                className="cms-btn cms-btn-ghost"
                disabled={busy}
                onClick={() => save({ status: "DRAFT" })}
              >
                Save draft
              </button>
              <button type="button" className="cms-btn cms-btn-ghost" disabled={busy} onClick={() => openPreview()}>
                Preview
              </button>
              <button
                type="button"
                className="cms-btn cms-btn-ghost"
                disabled={busy}
                onClick={() => save({ status: "ARCHIVED" })}
              >
                Unpublish
              </button>
              <button type="button" className="cms-btn cms-btn-ghost" onClick={() => setEditing(null)}>
                Cancel
              </button>
              {editing.id ? (
                <button
                  type="button"
                  className="cms-btn cms-btn-danger"
                  disabled={busy}
                  onClick={() => remove(editing.id)}
                >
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
