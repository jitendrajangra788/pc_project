"use client";

import { useEffect, useState } from "react";
import { formatBytes } from "@/lib/media-client";

export default function MediaPicker({ open, onClose, onSelect, title = "Choose image" }) {
  const [assets, setAssets] = useState([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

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

  async function onUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    setError("");
    const body = new FormData();
    body.append("file", file);
    const response = await fetch("/api/cms/media", { method: "POST", body });
    const data = await response.json();
    setUploading(false);
    if (!response.ok) {
      setError(data.error || "Upload failed");
      return;
    }
    setAssets((prev) => [data.asset, ...prev]);
    onSelect?.(data.asset);
    onClose?.();
  }

  if (!open) return null;

  return (
    <div className="cms-modal-backdrop" role="dialog" aria-modal="true" aria-label={title}>
      <div className="cms-modal">
        <div className="cms-modal-head">
          <div>
            <h2 style={{ margin: 0 }}>{title}</h2>
            <p className="cms-muted" style={{ margin: "6px 0 0" }}>
              Upload a new image or pick from the library (site photos are listed automatically).
            </p>
          </div>
          <button type="button" className="cms-btn cms-btn-ghost" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="cms-media-toolbar">
          <input
            type="search"
            placeholder="Search filename or alt…"
            value={q}
            onChange={(event) => setQ(event.target.value)}
          />
          <label className="cms-btn cms-btn-primary cms-file-btn">
            {uploading ? "Uploading…" : "Upload new"}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden disabled={uploading} onChange={onUpload} />
          </label>
        </div>

        {error ? <p className="cms-error">{error}</p> : null}
        {busy ? <p className="cms-muted">Loading…</p> : null}

        {!busy && assets.length === 0 ? (
          <p className="cms-muted">No images yet. Upload one to continue.</p>
        ) : (
          <div className="cms-media-grid cms-media-grid-compact">
            {assets.map((asset) => (
              <button
                key={asset.id}
                type="button"
                className="cms-media-card"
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
