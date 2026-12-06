"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import MediaPicker from "@/components/MediaPicker";
import { ACCEPT_IMAGES, uploadMediaFile } from "@/lib/media-client";
import { bodyToHtml } from "@/lib/blog-body";
import { playNotifySound, unlockNotifySound } from "@/lib/notify-sound";

const TipTapBlogEditor = dynamic(() => import("@/components/TipTapBlogEditor"), {
  ssr: false,
  loading: () => <div className="bpe-editor-skeleton">Loading editor…</div>
});

const TITLE_MAX = 100;
const EXCERPT_MAX = 160;
const SEO_TITLE_MAX = 60;
const SEO_DESC_MAX = 160;
const AUTOSAVE_MS = 2800;

const DEFAULT_CATEGORIES = ["Laptop", "CCTV", "Wi-Fi", "AMC", "Desktop", "Printer", "Guides"];
const DEFAULT_AUTHORS = ["SKYPC technicians", "SKYPC Team", "SKYPC Admin"];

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

function stripHtml(html) {
  return String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function looksLikeHtml(body) {
  const raw = String(body || "").trim();
  return /<(article|section|div|p|h[1-6]|ul|ol|figure|table)\b/i.test(raw);
}

function normalizeBodyForEditor(body) {
  const raw = String(body || "").trim();
  if (!raw) return "";
  if (looksLikeHtml(raw) && !/^!\[|^!video\[/m.test(raw)) return raw;
  return bodyToHtml(raw);
}

function parseFlags(schemaJson) {
  try {
    const parsed = JSON.parse(String(schemaJson || "").trim() || "{}");
    const flags = parsed?._skypc && typeof parsed._skypc === "object" ? parsed._skypc : {};
    return {
      featured: Boolean(flags.featured),
      showOnHomepage: Boolean(flags.showOnHomepage),
      allowComments: flags.allowComments !== false,
      shareSocial: flags.shareSocial !== false,
      autoSitemap: flags.autoSitemap !== false,
      raw: parsed
    };
  } catch {
    return {
      featured: false,
      showOnHomepage: false,
      allowComments: true,
      shareSocial: true,
      autoSitemap: true,
      raw: null
    };
  }
}

function buildSchemaJson(existingSchemaJson, flags) {
  let base = {};
  try {
    const parsed = JSON.parse(String(existingSchemaJson || "").trim() || "{}");
    if (parsed && typeof parsed === "object") base = parsed;
  } catch {
    base = {};
  }
  const next = {
    ...base,
    _skypc: {
      featured: Boolean(flags.featured),
      showOnHomepage: Boolean(flags.showOnHomepage),
      allowComments: Boolean(flags.allowComments),
      shareSocial: Boolean(flags.shareSocial),
      autoSitemap: Boolean(flags.autoSitemap)
    }
  };
  const keys = Object.keys(next).filter((k) => k !== "_skypc");
  if (!keys.length) return JSON.stringify({ _skypc: next._skypc });
  return JSON.stringify(next);
}

function blankPost(seed = {}) {
  const flags = parseFlags(seed.schemaJson);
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
    slugLocked: false,
    featured: flags.featured,
    showOnHomepage: flags.showOnHomepage,
    allowComments: flags.allowComments,
    shareSocial: flags.shareSocial,
    autoSitemap: flags.autoSitemap,
    ...seed,
    body: normalizeBodyForEditor(seed.body ?? ""),
    tags: Array.isArray(seed.tags) ? seed.tags : [],
    publishedAt: seed.publishedAt ? toDateTimeLocal(seed.publishedAt) || nowDateTimeLocal() : nowDateTimeLocal(),
    slugLocked: Boolean(seed.slug),
    featured: seed.featured ?? flags.featured,
    showOnHomepage: seed.showOnHomepage ?? flags.showOnHomepage,
    allowComments: seed.allowComments ?? flags.allowComments,
    shareSocial: seed.shareSocial ?? flags.shareSocial,
    autoSitemap: seed.autoSitemap ?? flags.autoSitemap
  };
}

function CharCount({ value, max }) {
  const n = String(value || "").length;
  const over = n > max;
  return (
    <span className={`bpe-char${over ? " is-over" : ""}`}>
      {n}/{max}
    </span>
  );
}

function Switch({ checked, onChange, label, id }) {
  return (
    <label className="bpe-switch" htmlFor={id}>
      <input
        id={id}
        type="checkbox"
        checked={Boolean(checked)}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="bpe-switch-ui" aria-hidden="true" />
      <span className="bpe-switch-label">{label}</span>
    </label>
  );
}

export default function BlogPostEditor({
  initialPost = null,
  categoryOptions = [],
  authorOptions = [],
  mode = "create"
}) {
  const router = useRouter();
  const [form, setForm] = useState(() => blankPost(initialPost || {}));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [slugEditing, setSlugEditing] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [device, setDevice] = useState("desktop");
  const [wordCount, setWordCount] = useState(0);
  const [coverPickerOpen, setCoverPickerOpen] = useState(false);
  const [coverUploading, setCoverUploading] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [dirty, setDirty] = useState(false);
  const autosaveTimer = useRef(null);
  const skipAutosave = useRef(true);
  const formRef = useRef(form);
  const coverInputRef = useRef(null);

  useEffect(() => {
    formRef.current = form;
  }, [form]);

  useEffect(() => {
    if (initialPost?.id) {
      setForm(blankPost(initialPost));
      setDirty(false);
      skipAutosave.current = true;
    }
  }, [initialPost?.id]);

  const categories = useMemo(() => {
    const set = new Set(
      [...DEFAULT_CATEGORIES, ...categoryOptions, form.category]
        .map((c) => String(c || "").trim())
        .filter((c) => c.length > 1)
    );
    return [...set];
  }, [categoryOptions, form.category]);

  const authors = useMemo(() => {
    const set = new Set([...DEFAULT_AUTHORS, ...authorOptions, form.author].filter(Boolean));
    return [...set];
  }, [authorOptions, form.author]);

  const patch = useCallback((updater) => {
    setForm((prev) => {
      const next = typeof updater === "function" ? updater(prev) : { ...prev, ...updater };
      return next;
    });
    setDirty(true);
    setError("");
  }, []);

  function onTitleChange(title) {
    patch((prev) => {
      const next = { ...prev, title: title.slice(0, TITLE_MAX) };
      if (!prev.slugLocked) next.slug = slugifyClient(title);
      if (!prev.seoTitle || prev.seoTitle === prev.title) next.seoTitle = title.slice(0, SEO_TITLE_MAX);
      if (!prev.h1 || prev.h1 === prev.title) next.h1 = title;
      if (!prev.coverAlt && prev.coverImageUrl) next.coverAlt = title;
      return next;
    });
  }

  function addTag(raw) {
    const tag = String(raw || "").trim();
    if (!tag) return;
    patch((prev) => {
      if (prev.tags.map((t) => t.toLowerCase()).includes(tag.toLowerCase())) return prev;
      return { ...prev, tags: [...prev.tags, tag] };
    });
    setTagInput("");
  }

  function removeTag(tag) {
    patch((prev) => ({ ...prev, tags: prev.tags.filter((t) => t !== tag) }));
  }

  async function uploadCover(file) {
    if (!file) return;
    setCoverUploading(true);
    setError("");
    try {
      const asset = await uploadMediaFile(file, { alt: form.title || "" });
      patch({
        coverImageUrl: asset.url,
        coverAlt: form.coverAlt || asset.alt || form.title || ""
      });
      setMessage("Featured image uploaded");
    } catch (err) {
      setError(err?.message || "Cover upload failed");
    } finally {
      setCoverUploading(false);
    }
  }

  function buildPayload(override = {}) {
    const current = formRef.current;
    const status = override.status ?? current.status;
    const schemaJson = buildSchemaJson(current.schemaJson, {
      featured: current.featured,
      showOnHomepage: current.showOnHomepage,
      allowComments: current.allowComments,
      shareSocial: current.shareSocial,
      autoSitemap: current.autoSitemap
    });
    return {
      id: current.id || undefined,
      title: current.title.trim(),
      slug: current.slug || slugifyClient(current.title),
      excerpt: String(current.excerpt || "").slice(0, EXCERPT_MAX),
      body: current.body || "",
      coverImageUrl: current.coverImageUrl || "",
      coverAlt: current.coverAlt || current.title,
      category: current.category || "",
      author: current.author || "SKYPC technicians",
      tags: current.tags,
      keywords: current.keywords || "",
      seoTitle: current.seoTitle || current.title,
      seoDescription: current.seoDescription || current.excerpt,
      h1: current.h1 || current.title,
      h2: current.h2 || "",
      h3: current.h3 || "",
      canonicalUrl: current.canonicalUrl || "",
      noIndex: Boolean(current.noIndex),
      schemaJson,
      publishedAt: override.publishedAt ?? current.publishedAt ?? null,
      sortOrder: current.featured ? -10 : current.sortOrder || 0,
      status
    };
  }

  function validateForSave(status) {
    const current = formRef.current;
    if (!current.title?.trim() || current.title.trim().length < 3) {
      return "Blog title is required (min 3 characters)";
    }
    if (!stripHtml(current.body)) {
      return "Blog content is required";
    }
    if ((status === "PUBLISHED" || status === "SCHEDULED") && !current.coverImageUrl) {
      return "Add a featured image before publishing";
    }
    if ((status === "PUBLISHED" || status === "SCHEDULED") && !String(current.category || "").trim()) {
      return "Select a category before publishing";
    }
    if ((status === "PUBLISHED" || status === "SCHEDULED") && !String(current.excerpt || "").trim()) {
      return "Short description is required";
    }
    if (status === "SCHEDULED") {
      if (!current.publishedAt) return "Choose a publish date to schedule";
      if (new Date(current.publishedAt).getTime() <= Date.now()) {
        return "Schedule time must be in the future";
      }
    }
    return "";
  }

  async function save(override = {}, { silent = false, navigateAfterCreate = true } = {}) {
    const status = override.status ?? formRef.current.status;
    if (!silent) {
      const err = validateForSave(status);
      if (err) {
        setError(err);
        return null;
      }
    } else {
      const current = formRef.current;
      if (!current.title?.trim() || current.title.trim().length < 3) return null;
      if (!stripHtml(current.body)) return null;
    }

    if (!silent) setBusy(true);
    if (!silent) {
      setError("");
      setMessage("");
    }

    const isNew = !formRef.current.id;
    const payload = buildPayload(override);

    try {
      const response = await fetch("/api/cms/blog", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (!response.ok) {
        if (!silent) setError(data.error || "Save failed");
        return null;
      }

      const flags = parseFlags(data.item.schemaJson);
      const next = blankPost({
        ...data.item,
        featured: flags.featured,
        showOnHomepage: flags.showOnHomepage,
        allowComments: flags.allowComments,
        shareSocial: flags.shareSocial,
        autoSitemap: flags.autoSitemap
      });
      skipAutosave.current = true;
      setForm(next);
      setDirty(false);
      setLastSavedAt(new Date());

      if (!silent) {
        const label =
          data.item.status === "PUBLISHED"
            ? "Published — live on /blog and sitemap updated"
            : data.item.status === "SCHEDULED"
              ? "Scheduled — will auto-publish at the set time"
              : data.item.status === "ARCHIVED"
                ? "Unpublished (archived)"
                : "Draft saved";
        setMessage(label);
        if (data.item.status === "PUBLISHED") {
          await unlockNotifySound();
          playNotifySound("book");
        }
      }

      if (isNew && navigateAfterCreate && data.item.id) {
        router.replace(`/admin/blog/${data.item.id}`);
      }
      router.refresh();
      return data.item;
    } catch (err) {
      if (!silent) setError(err?.message || "Network error");
      return null;
    } finally {
      if (!silent) setBusy(false);
    }
  }

  // Autosave drafts
  useEffect(() => {
    if (skipAutosave.current) {
      skipAutosave.current = false;
      return;
    }
    if (!dirty) return;
    if (busy) return;
    const status = form.status;
    // Autosave only for drafts / new posts, or quiet updates while editing draft/scheduled
    if (status === "PUBLISHED" || status === "ARCHIVED") return;

    if (autosaveTimer.current) window.clearTimeout(autosaveTimer.current);
    autosaveTimer.current = window.setTimeout(async () => {
      const saved = await save({ status: formRef.current.status || "DRAFT" }, { silent: true, navigateAfterCreate: true });
      if (saved) setMessage("Draft auto-saved");
    }, AUTOSAVE_MS);

    return () => {
      if (autosaveTimer.current) window.clearTimeout(autosaveTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, dirty, busy]);

  async function openPreview() {
    setBusy(true);
    setError("");
    const saved = await save(
      { status: formRef.current.status || "DRAFT" },
      { silent: false, navigateAfterCreate: true }
    );
    setBusy(false);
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

  const checklist = useMemo(
    () => [
      { ok: Boolean(form.seoTitle?.trim() || form.title?.trim()), label: "Meta Title is set" },
      { ok: Boolean(form.seoDescription?.trim() || form.excerpt?.trim()), label: "Meta Description is set" },
      { ok: Boolean(form.keywords?.trim()), label: "Focus Keyword added" },
      {
        ok: Boolean(form.canonicalUrl?.trim()) || Boolean(form.slug?.trim()),
        label: "Canonical URL is correct"
      },
      { ok: form.autoSitemap !== false, label: "Sitemap will be updated" }
    ],
    [form]
  );

  const previewDate = useMemo(() => {
    try {
      const d = form.publishedAt ? new Date(form.publishedAt) : new Date();
      return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    } catch {
      return "—";
    }
  }, [form.publishedAt]);

  const isEdit = Boolean(form.id) || mode === "edit";

  return (
    <div className="bpe">
      <div className="bpe-top">
        <div className="bpe-crumbs">
          <Link href="/admin">Home</Link>
          <span>/</span>
          <Link href="/admin">Dashboard</Link>
          <span>/</span>
          <Link href="/admin/blog">Blog Management</Link>
          <span>/</span>
          <span>{isEdit ? "Edit Blog Post" : "Add Blog Post"}</span>
        </div>
        <div className="bpe-top-row">
          <div>
            <h2 className="bpe-title">
              <span className="bpe-title-ico" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                </svg>
              </span>
              {isEdit ? "Edit Blog Post" : "Add Blog Post"}
            </h2>
            <p className="bpe-sub">
              {isEdit ? "Update this post for your website." : "Create a new blog post for your website."}
            </p>
          </div>
          <Link className="cms-btn cms-btn-dark bpe-back" href="/admin/blog">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
            Back to Blogs
          </Link>
        </div>
        {(message || error || lastSavedAt) && (
          <div className="bpe-status-line">
            {error ? <p className="cms-error">{error}</p> : null}
            {message && !error ? <p className="cms-success">{message}</p> : null}
            {lastSavedAt && !error ? (
              <p className="cms-muted bpe-saved-at">
                Last saved{" "}
                {lastSavedAt.toLocaleTimeString("en-GB", {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit"
                })}
                {dirty ? " · unsaved changes" : ""}
              </p>
            ) : null}
          </div>
        )}
      </div>

      <div className="bpe-grid">
        <div className="bpe-col bpe-col-main">
          <section className="bpe-card">
            <h3 className="bpe-card-title">Basic Information</h3>
            <label className="cms-field">
              <span className="bpe-label-row">
                <span>
                  Blog Title <span className="bpe-req">*</span>
                </span>
                <CharCount value={form.title} max={TITLE_MAX} />
              </span>
              <input
                value={form.title}
                maxLength={TITLE_MAX}
                onChange={(e) => onTitleChange(e.target.value)}
                placeholder="Enter an engaging blog title"
              />
            </label>

            <label className="cms-field">
              <span className="bpe-label-row">
                <span>
                  Slug <span className="bpe-muted-inline">(Auto Generated)</span>
                </span>
                <button
                  type="button"
                  className="bpe-text-btn"
                  onClick={() => {
                    setSlugEditing(true);
                    patch({ slugLocked: true });
                  }}
                >
                  Edit
                </button>
              </span>
              <div className="bpe-slug-row">
                <span className="bpe-slug-prefix">/blog/</span>
                <input
                  value={form.slug}
                  readOnly={!slugEditing}
                  onChange={(e) =>
                    patch({
                      slug: slugifyClient(e.target.value),
                      slugLocked: true
                    })
                  }
                  placeholder="auto-generated-slug"
                />
              </div>
            </label>

            <label className="cms-field">
              <span className="bpe-label-row">
                <span>
                  Short Description <span className="bpe-req">*</span>
                </span>
                <CharCount value={form.excerpt} max={EXCERPT_MAX} />
              </span>
              <textarea
                rows={3}
                value={form.excerpt}
                maxLength={EXCERPT_MAX}
                onChange={(e) => patch({ excerpt: e.target.value.slice(0, EXCERPT_MAX) })}
                placeholder="Write a brief summary of your blog post"
              />
            </label>
          </section>

          <section className="bpe-card">
            <h3 className="bpe-card-title">
              Featured Image <span className="bpe-req">*</span>
            </h3>
            <div className="bpe-cover-grid">
              <div
                className={`bpe-dropzone${coverUploading ? " is-busy" : ""}`}
                role="button"
                tabIndex={0}
                onClick={() => !coverUploading && coverInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    coverInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files?.[0];
                  if (file) uploadCover(file);
                }}
              >
                <div className="bpe-drop-ico" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M12 16V7" />
                    <path d="M8.5 10.5 12 7l3.5 3.5" />
                    <path d="M20 16.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1.5" />
                  </svg>
                </div>
                <p>
                  <strong>Drag & drop</strong> your image here
                </p>
                <p className="cms-muted">PNG, JPG, WEBP · or browse files</p>
                <div className="bpe-drop-actions">
                  <button
                    type="button"
                    className="cms-btn cms-btn-ghost"
                    disabled={coverUploading}
                    onClick={(e) => {
                      e.stopPropagation();
                      coverInputRef.current?.click();
                    }}
                  >
                    {coverUploading ? "Uploading…" : "Upload"}
                  </button>
                  <button
                    type="button"
                    className="cms-btn cms-btn-ghost"
                    disabled={coverUploading}
                    onClick={(e) => {
                      e.stopPropagation();
                      setCoverPickerOpen(true);
                    }}
                  >
                    Library
                  </button>
                </div>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept={ACCEPT_IMAGES}
                  hidden
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) uploadCover(file);
                  }}
                />
              </div>
              <div className="bpe-cover-preview">
                {form.coverImageUrl ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={form.coverImageUrl} alt={form.coverAlt || form.title || "Cover"} />
                    <button
                      type="button"
                      className="bpe-cover-remove"
                      aria-label="Remove featured image"
                      onClick={() => patch({ coverImageUrl: "", coverAlt: "" })}
                    >
                      ×
                    </button>
                  </>
                ) : (
                  <div className="bpe-cover-empty">No image selected</div>
                )}
              </div>
            </div>
            {form.coverImageUrl ? (
              <label className="cms-field" style={{ marginTop: 12 }}>
                Image alt text
                <input
                  value={form.coverAlt}
                  onChange={(e) => patch({ coverAlt: e.target.value })}
                  placeholder="Describe the image for SEO"
                />
              </label>
            ) : null}
          </section>

          <section className="bpe-card">
            <div className="bpe-card-head">
              <h3 className="bpe-card-title" style={{ margin: 0 }}>
                Blog Content <span className="bpe-req">*</span>
              </h3>
              <p className="bpe-card-hint">
                Article body — photos/videos yahan insert hote hain. Publish ke baad public /blog pe dikhega.
              </p>
            </div>
            <TipTapBlogEditor
              value={form.body}
              onChange={(html) => patch({ body: html })}
              onWordCount={setWordCount}
              disabled={busy}
              placeholder="Start with an intro paragraph. Then add Heading 2, bullet points, and insert a Photo from the Media toolbar."
            />
          </section>

          <section className="bpe-card">
            <h3 className="bpe-card-title">SEO Settings</h3>
            <label className="cms-field">
              <span className="bpe-label-row">
                <span>SEO Title</span>
                <CharCount value={form.seoTitle || form.title} max={SEO_TITLE_MAX} />
              </span>
              <input
                value={form.seoTitle}
                maxLength={SEO_TITLE_MAX}
                onChange={(e) => patch({ seoTitle: e.target.value.slice(0, SEO_TITLE_MAX) })}
                placeholder={form.title || "SEO title"}
              />
            </label>
            <label className="cms-field">
              <span className="bpe-label-row">
                <span>Meta Description</span>
                <CharCount value={form.seoDescription || form.excerpt} max={SEO_DESC_MAX} />
              </span>
              <textarea
                rows={3}
                value={form.seoDescription}
                maxLength={SEO_DESC_MAX}
                onChange={(e) => patch({ seoDescription: e.target.value.slice(0, SEO_DESC_MAX) })}
                placeholder={form.excerpt || "Meta description for search engines"}
              />
            </label>
            <label className="cms-field">
              Focus Keyword
              <input
                value={form.keywords}
                onChange={(e) => patch({ keywords: e.target.value })}
                placeholder="Primary SEO keyword"
              />
            </label>
            <label className="cms-field">
              Canonical URL
              <input
                value={form.canonicalUrl}
                onChange={(e) => patch({ canonicalUrl: e.target.value })}
                placeholder={form.slug ? `https://skypc.in/blog/${form.slug}` : "https://skypc.in/blog/…"}
              />
            </label>
            <label className="bpe-check">
              <input
                type="checkbox"
                checked={Boolean(form.noIndex)}
                onChange={(e) => patch({ noIndex: e.target.checked })}
              />
              Noindex this post
            </label>
          </section>
        </div>

        <div className="bpe-col bpe-col-side">
          <section className="bpe-card">
            <h3 className="bpe-card-title">Blog Categories & Tags</h3>
            <label className="cms-field">
              Category <span className="bpe-req">*</span>
              <div className="bpe-cat-row">
                <select
                  value={categories.includes(form.category) ? form.category : ""}
                  onChange={(e) => patch({ category: e.target.value })}
                >
                  <option value="">Select a category</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <input
                  value={categories.includes(form.category) ? "" : form.category}
                  onChange={(e) => patch({ category: e.target.value })}
                  placeholder="Or type a new category"
                />
              </div>
            </label>
            <label className="cms-field">
              Tags
              <div className="bpe-tags">
                {form.tags.map((tag) => (
                  <button key={tag} type="button" className="bpe-tag" onClick={() => removeTag(tag)}>
                    {tag} <span aria-hidden="true">×</span>
                  </button>
                ))}
                <input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === ",") {
                      e.preventDefault();
                      addTag(tagInput.replace(/,/g, ""));
                    }
                    if (e.key === "Backspace" && !tagInput && form.tags.length) {
                      removeTag(form.tags[form.tags.length - 1]);
                    }
                  }}
                  onBlur={() => addTag(tagInput)}
                  placeholder={form.tags.length ? "" : "Add tags…"}
                />
              </div>
            </label>
          </section>

          <section className="bpe-card">
            <h3 className="bpe-card-title">Author & Publishing</h3>
            <label className="cms-field">
              Author <span className="bpe-req">*</span>
              <select value={form.author || ""} onChange={(e) => patch({ author: e.target.value })}>
                {authors.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </label>

            <div className="bpe-status-seg" role="group" aria-label="Publish status">
              {[
                ["DRAFT", "Draft"],
                ["PUBLISHED", "Published"],
                ["SCHEDULED", "Schedule"]
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={`bpe-seg${form.status === value ? " is-active" : ""}`}
                  onClick={() => patch({ status: value })}
                >
                  {label}
                </button>
              ))}
            </div>

            <label className="cms-field">
              Publish Date
              <input
                type="datetime-local"
                value={form.publishedAt || ""}
                onChange={(e) => patch({ publishedAt: e.target.value })}
              />
            </label>

            <div className="bpe-switches">
              <Switch
                id="featured"
                checked={form.featured}
                onChange={(featured) => patch({ featured })}
                label="Make this post featured"
              />
              <Switch
                id="homepage"
                checked={form.showOnHomepage}
                onChange={(showOnHomepage) => patch({ showOnHomepage })}
                label="Show on Homepage"
              />
            </div>
          </section>

          <section className="bpe-card">
            <h3 className="bpe-card-title">Additional Options</h3>
            <div className="bpe-switches">
              <Switch
                id="comments"
                checked={form.allowComments}
                onChange={(allowComments) => patch({ allowComments })}
                label="Allow Comments"
              />
              <Switch
                id="social"
                checked={form.shareSocial}
                onChange={(shareSocial) => patch({ shareSocial })}
                label="Share on Social Media"
              />
              <Switch
                id="sitemap"
                checked={form.autoSitemap}
                onChange={(autoSitemap) => patch({ autoSitemap })}
                label="Auto Update Sitemap"
              />
            </div>
          </section>

          <div className="bpe-actions">
            <button
              type="button"
              className="cms-btn cms-btn-ghost"
              disabled={busy}
              onClick={() => save({ status: "DRAFT" })}
            >
              Save Draft
            </button>
            <button type="button" className="cms-btn cms-btn-ghost" disabled={busy} onClick={openPreview}>
              Preview
            </button>
            {form.id ? (
              <button
                type="button"
                className="cms-btn cms-btn-ghost"
                disabled={busy || form.status === "ARCHIVED"}
                onClick={() => save({ status: "ARCHIVED" })}
              >
                Unpublish
              </button>
            ) : null}
            <button
              type="button"
              className="cms-btn cms-btn-dark bpe-publish"
              disabled={busy}
              onClick={() =>
                save({
                  status: form.status === "SCHEDULED" ? "SCHEDULED" : "PUBLISHED",
                  publishedAt:
                    form.status === "SCHEDULED"
                      ? form.publishedAt
                      : form.publishedAt || nowDateTimeLocal()
                })
              }
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M5 12h14" />
                <path d="m13 6 6 6-6 6" />
              </svg>
              {busy ? "Saving…" : form.status === "SCHEDULED" ? "Schedule Post" : "Publish Post"}
            </button>
          </div>
        </div>

        <div className="bpe-col bpe-col-preview">
          <section className="bpe-card bpe-preview-card">
            <div className="bpe-preview-head">
              <h3 className="bpe-card-title" style={{ margin: 0 }}>
                Live Preview
              </h3>
              <div className="bpe-device-tabs" role="tablist">
                {[
                  ["desktop", "Desktop"],
                  ["tablet", "Tablet"],
                  ["mobile", "Mobile"]
                ].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={device === id}
                    className={`bpe-device-tab${device === id ? " is-active" : ""}`}
                    onClick={() => setDevice(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className={`bpe-device bpe-device-${device}`}>
              <div className="bpe-device-chrome">
                <span className="bpe-logo">SKYPC</span>
                <span className="bpe-chrome-icons" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3-3" />
                  </svg>
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 7h16M4 12h16M4 17h16" />
                  </svg>
                </span>
              </div>
              <div className="bpe-device-body">
                {form.coverImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="bpe-preview-cover" src={form.coverImageUrl} alt="" />
                ) : (
                  <div className="bpe-preview-cover is-empty" />
                )}
                {form.category ? <p className="bpe-preview-cat">{form.category}</p> : null}
                <h4>{form.title || "Your blog title"}</h4>
                <p className="bpe-preview-meta">
                  {previewDate} · {form.author || "SKYPC"}
                  {wordCount ? ` · ${wordCount} words` : ""}
                </p>
                <p className="bpe-preview-excerpt">
                  {form.excerpt || "Short description will appear here…"}
                </p>
                <span className="bpe-readmore">Read More →</span>
              </div>
            </div>
          </section>

          <section className="bpe-card bpe-checklist-card">
            <h3 className="bpe-card-title">SEO Checklist</h3>
            <ul className="bpe-checklist">
              {checklist.map((item) => (
                <li key={item.label} className={item.ok ? "is-ok" : "is-miss"}>
                  <span aria-hidden="true">{item.ok ? "✓" : "○"}</span>
                  {item.label}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <MediaPicker
        open={coverPickerOpen}
        title="Choose featured image"
        imagesOnly
        accept={ACCEPT_IMAGES}
        onClose={() => setCoverPickerOpen(false)}
        onSelect={(asset) => {
          if (!asset?.url) return;
          patch({
            coverImageUrl: asset.url,
            coverAlt: form.coverAlt || asset.alt || form.title || ""
          });
          setCoverPickerOpen(false);
        }}
      />
    </div>
  );
}
