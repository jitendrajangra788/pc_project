"use client";

import { useEffect, useState } from "react";
import { formatBytes } from "@/lib/media-client";
import CmsUploadStatus from "@/components/CmsUploadStatus";

export default function MediaPicker({ open, onClose, onSelect, title = "Choose image" }) {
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
      setAssets(data.assets || []);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [open, q]);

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
    setUploadStatus("uploading");
    setUploadName(file.name);
    setUploadPreview("");
    setUploadMessage("");
    setError("");
    const body = new FormData();
    body.append("file", file);
    try {
      const response = await fetch("/api/cms/media", { method: "POST", body });
      const data = await response.json();
      if (!response.ok) {
        setUploadStatus("error");
        setUploadMessage(data.error || "Upload failed");
        setError(data.error || "Upload failed");
        return;
      }
      setAssets((prev) => [data.asset, ...prev]);
      setUploadStatus("done");
      setUploadName(data.asset.filename || file.name);
      setUploadPreview(data.asset.url || "");
      setUploadMessage("Photo uploaded — inserting now…");
      window.setTimeout(() => {
        onSelect?.(data.asset);
        onClose?.();
      }, 700);
    } catch (err) {
      setUploadStatus("error");
      setUploadMessage(err?.message || "Network error — try again");
      setError(err?.message || "Network error — try again");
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
              Upload a new image or pick from the library (site photos are listed automatically).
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
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              hidden
              disabled={uploading}
              onChange={onUpload}
            />
          </label>
        </div>

        {error && uploadStatus !== "error" ? <p className="cms-error">{error}</p> : null}
        {busy ? <p className="cms-muted">Loading library…</p> : null}

        {!busy && assets.length === 0 ? (
          <p className="cms-muted">No images yet. Click <strong>Upload new</strong> to add one.</p>
        ) : (
          <div className={`cms-media-grid cms-media-grid-compact${uploading ? " is-dimmed" : ""}`}>
            {assets.map((asset) => (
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
                <img src={asset.url} alt={asset.alt || asset.filename} />
                <span>
                  <strong>{asset.filename}</strong>
                  <small>
                    {formatBytes(asset.size)}
                    {asset.alt ? ` · ${asset.alt}` : ""}
                  </small>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
