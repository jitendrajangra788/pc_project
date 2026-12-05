"use client";

import { useEffect, useState } from "react";
import { ACCEPT_MEDIA, formatBytes, isVideoFile, uploadMediaFile } from "@/lib/media-client";
import CmsUploadStatus from "@/components/CmsUploadStatus";

export default function MediaPicker({
  open,
  onClose,
  onSelect,
  title = "Choose media",
  accept = ACCEPT_MEDIA,
  imagesOnly = false
}) {
  const [assets, setAssets] = useState([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [uploadStatus, setUploadStatus] = useState("");
  const [uploadName, setUploadName] = useState("");
  const [uploadPreview, setUploadPreview] = useState("");
  const [uploadMessage, setUploadMessage] = useState("");

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    async function load() {
      setBusy(true);
      setError("");
      const response = await fetch(`/api/cms/media${q ? `?q=${encodeURIComponent(q)}` : ""}`);
      const data = await response.json();
      if (cancelled) return;
      setBusy(false);
      if (!response.ok) {
        setError(data.error || "Failed to load media");
        return;
      }
      let list = data.assets || [];
      if (imagesOnly) list = list.filter((asset) => !asset.isVideo && !isVideoFile(asset.mimeType || asset.url));
      setAssets(list);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [open, q, imagesOnly]);

  useEffect(() => {
    if (!open) {
      setUploadStatus("");
      setUploadName("");
      setUploadPreview("");
      setUploadMessage("");
      setError("");
    }
  }, [open]);

  async function onUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (imagesOnly && isVideoFile(file)) {
      setError("Pick an image file (JPG, PNG, WebP, GIF, AVIF…)");
      return;
    }
    setUploadStatus("uploading");
    setUploadName(file.name);
    setUploadPreview("");
    setUploadMessage(isVideoFile(file) ? "Uploading video — this can take a minute…" : "Uploading image…");
    setError("");
    try {
      const asset = await uploadMediaFile(file, { alt: file.name.replace(/\.[^.]+$/, "") });
      setAssets((prev) => [asset, ...prev.filter((row) => row.id !== asset.id)]);
      setUploadStatus("done");
      setUploadName(asset.filename || file.name);
      setUploadPreview(asset.isVideo ? "" : asset.url || "");
      setUploadMessage(asset.isVideo ? "Video uploaded — inserting now…" : "Photo uploaded — inserting now…");
      window.setTimeout(() => {
        onSelect?.(asset);
        onClose?.();
      }, 700);
    } catch (err) {
      setUploadStatus("error");
      setUploadMessage(err?.message || "Upload failed");
      setError(err?.message || "Upload failed");
    }
  }

  if (!open) return null;

  const uploading = uploadStatus === "uploading";

  return (
    <div className="cms-modal-backdrop" role="dialog" aria-modal="true" aria-label={title}>
      <div className={`cms-modal${uploading ? " is-uploading" : ""}`}>
        <div className="cms-modal-head">
          <div>
            <h2 style={{ margin: 0 }}>{title}</h2>
            <p className="cms-muted" style={{ margin: "6px 0 0" }}>
              {imagesOnly
                ? "Upload JPG/PNG/WebP/GIF/AVIF or pick from the library."
                : "Upload images or videos (MP4/WebM/MOV), or pick from the library."}
            </p>
          </div>
          <button type="button" className="cms-btn cms-btn-ghost" onClick={onClose} disabled={uploading}>
            Close
          </button>
        </div>

        <CmsUploadStatus
          status={uploadStatus}
          fileName={uploadName}
          previewUrl={uploadPreview}
          message={uploadMessage}
        />

        <div className="cms-media-toolbar">
          <input
            type="search"
            placeholder="Search filename or alt…"
            value={q}
            disabled={uploading}
            onChange={(event) => setQ(event.target.value)}
          />
          <label className={`cms-btn cms-btn-primary cms-file-btn${uploading ? " is-disabled" : ""}`}>
            {uploading ? "Uploading…" : "Upload new"}
            <input type="file" accept={accept} hidden disabled={uploading} onChange={onUpload} />
          </label>
        </div>

        {error && uploadStatus !== "error" ? <p className="cms-error">{error}</p> : null}
        {busy ? <p className="cms-muted">Loading library…</p> : null}

        {!busy && assets.length === 0 ? (
          <p className="cms-muted">
            No media yet. Click <strong>Upload new</strong> to add one.
          </p>
        ) : (
          <div className={`cms-media-grid cms-media-grid-compact${uploading ? " is-dimmed" : ""}`}>
            {assets.map((asset) => {
              const video = asset.isVideo || isVideoFile(asset.mimeType || asset.url);
              return (
                <button
                  key={asset.id}
                  type="button"
                  className="cms-media-card"
                  disabled={uploading}
                  onClick={() => {
                    onSelect?.(asset);
                    onClose?.();
                  }}
                >
                  {video ? (
                    <video src={asset.url} muted playsInline preload="metadata" />
                  ) : (
                    <img src={asset.url} alt={asset.alt || asset.filename} />
                  )}
                  <span>
                    <strong>{asset.filename}</strong>
                    <small>
                      {video ? "Video · " : ""}
                      {formatBytes(asset.size)}
                      {asset.alt ? ` · ${asset.alt}` : ""}
                    </small>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
