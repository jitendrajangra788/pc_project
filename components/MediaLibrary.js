"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ACCEPT_MEDIA, formatBytes, isVideoFile, uploadMediaFile } from "@/lib/media-client";
import CmsRowActions from "@/components/CmsRowActions";
import CmsUploadStatus from "@/components/CmsUploadStatus";

export default function MediaLibrary({ initialAssets = [] }) {
  const router = useRouter();
  const [assets, setAssets] = useState(initialAssets);
  const [q, setQ] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [altDraft, setAltDraft] = useState("");
  const [uploadStatus, setUploadStatus] = useState("");
  const [uploadName, setUploadName] = useState("");
  const [uploadMessage, setUploadMessage] = useState("");
  const [uploadPreview, setUploadPreview] = useState("");

  useEffect(() => {
    setAssets(initialAssets);
  }, [initialAssets]);

  async function refresh(search = q) {
    const response = await fetch(`/api/cms/media${search ? `?q=${encodeURIComponent(search)}` : ""}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Failed to load media");
    setAssets(data.assets || []);
  }

  async function onUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setBusy(true);
    setError("");
    setMessage("");
    setUploadStatus("uploading");
    setUploadName(file.name);
    setUploadMessage(isVideoFile(file) ? "Uploading video — this can take a minute…" : "Uploading image…");
    setUploadPreview("");
    try {
      const asset = await uploadMediaFile(file, { alt: file.name.replace(/\.[^.]+$/, "") });
      setBusy(false);
      setAssets((prev) => [asset, ...prev.filter((row) => row.id !== asset.id)]);
      setUploadStatus("done");
      setUploadName(asset.filename || file.name);
      setUploadPreview(asset.isVideo ? "" : asset.url || "");
      setUploadMessage(asset.isVideo ? "Video uploaded to library" : "Upload complete — image is in the library");
      setMessage(`Uploaded ${asset.filename}`);
      window.setTimeout(() => setUploadStatus(""), 2800);
      router.refresh();
    } catch (err) {
      setBusy(false);
      setUploadStatus("error");
      setUploadMessage(err?.message || "Network error — try again");
      setError(err?.message || "Network error — try again");
    }
  }

  async function saveAlt(id) {
    setBusy(true);
    setError("");
    setMessage("");
    const response = await fetch("/api/cms/media", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, alt: altDraft })
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Update failed");
      return;
    }
    setAssets((prev) => prev.map((row) => (row.id === id ? data.asset : row)));
    setEditingId("");
    setMessage("Alt text saved");
    router.refresh();
  }

  async function remove(id) {
    if (!window.confirm("Delete this file from the library?")) return;
    setBusy(true);
    setError("");
    setMessage("");
    const response = await fetch(`/api/cms/media?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Delete failed");
      return;
    }
    setAssets((prev) => prev.filter((row) => row.id !== id));
    setMessage("Media deleted");
    router.refresh();
  }

  async function copyUrl(url) {
    try {
      await navigator.clipboard.writeText(url);
      setMessage(`Copied ${url}`);
    } catch {
      setMessage(url);
    }
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <article className="cms-card">
        <div className="cms-media-toolbar">
          <input
            type="search"
            placeholder="Search uploads…"
            value={q}
            onChange={(event) => setQ(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                refresh().catch((err) => setError(err.message));
              }
            }}
          />
          <button
            type="button"
            className="cms-btn cms-btn-ghost"
            disabled={busy}
            onClick={() => refresh().catch((err) => setError(err.message))}
          >
            Search
          </button>
          <label className="cms-btn cms-btn-primary cms-file-btn">
            {busy && uploadStatus === "uploading" ? "Uploading…" : "Upload media"}
            <input type="file" accept={ACCEPT_MEDIA} hidden disabled={busy} onChange={onUpload} />
          </label>
        </div>
        <p className="cms-muted" style={{ margin: "10px 0 0" }}>
          Images: JPG, PNG, WebP, GIF, AVIF (max 12 MB) · Videos: MP4, WebM, MOV (max 80 MB) · live uses Vercel Blob
        </p>
        <CmsUploadStatus
          status={uploadStatus}
          fileName={uploadName}
          message={uploadMessage}
          previewUrl={uploadPreview}
        />
        {message && uploadStatus !== "done" ? <p className="cms-success" style={{ marginTop: 12 }}>{message}</p> : null}
        {error && uploadStatus !== "error" ? <p className="cms-error" style={{ marginTop: 12 }}>{error}</p> : null}
      </article>

      {assets.length === 0 ? (
        <article className="cms-card">
          <h2>No media yet</h2>
          <div className="cms-empty">Upload photos or videos to reuse across the CMS.</div>
        </article>
      ) : (
        <div className="cms-media-grid">
          {assets.map((asset) => {
            const video = asset.isVideo || isVideoFile(asset.mimeType || asset.url);
            return (
              <article className="cms-media-card cms-media-card-static" key={asset.id}>
                {video ? (
                  <video src={asset.url} muted playsInline preload="metadata" controls />
                ) : (
                  <img src={asset.url} alt={asset.alt || asset.filename} />
                )}
                <div className="cms-media-meta">
                  <strong title={asset.filename}>{asset.filename}</strong>
                  <small>
                    {video ? "Video · " : ""}
                    {formatBytes(asset.size)} · {new Date(asset.createdAt).toLocaleString()}
                  </small>
                  {editingId === asset.id ? (
                    <div className="cms-media-edit">
                      <input
                        value={altDraft}
                        onChange={(event) => setAltDraft(event.target.value)}
                        placeholder="Alt text"
                      />
                      <button type="button" className="cms-btn cms-btn-primary" disabled={busy} onClick={() => saveAlt(asset.id)}>
                        Save
                      </button>
                      <button type="button" className="cms-btn cms-btn-ghost" onClick={() => setEditingId("")}>
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <p className="cms-muted" style={{ margin: "6px 0 0", fontSize: 13 }}>
                      {asset.alt || "No alt text"}
                    </p>
                  )}
                  <div className="cms-actions" style={{ marginTop: 10, alignItems: "center" }}>
                    <button type="button" className="cms-btn cms-btn-ghost cms-btn-compact" onClick={() => copyUrl(asset.url)}>
                      Copy URL
                    </button>
                    <CmsRowActions
                      disabled={busy}
                      editLabel="Edit alt"
                      onEdit={() => {
                        setEditingId(asset.id);
                        setAltDraft(asset.alt || "");
                      }}
                      onDelete={
                        String(asset.url || "").startsWith("/images/")
                          ? undefined
                          : () => remove(asset.id)
                      }
                    />
                    {String(asset.url || "").startsWith("/images/") ? (
                      <span className="cms-muted" style={{ fontSize: 12 }}>
                        Site image
                      </span>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
