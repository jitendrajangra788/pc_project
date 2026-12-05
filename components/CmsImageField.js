"use client";

import { useState } from "react";
import MediaPicker from "@/components/MediaPicker";
import CmsUploadStatus from "@/components/CmsUploadStatus";

export default function CmsImageField({
  label = "Image",
  value = "",
  onChange,
  altValue = "",
  onAltChange,
  showAlt = false,
  pickerTitle = "Choose image",
  placeholder = "/images/… or upload",
  hideUrl = false,
  hideEmpty = false,
  compact = false
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [uploadName, setUploadName] = useState("");
  const [uploadMessage, setUploadMessage] = useState("");
  const [error, setError] = useState("");

  const uploading = uploadStatus === "uploading";

  async function uploadFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploadStatus("uploading");
    setUploadName(file.name);
    setUploadMessage("");
    setError("");
    const body = new FormData();
    body.append("file", file);
    if (altValue) body.append("alt", altValue);
    try {
      const response = await fetch("/api/cms/media", { method: "POST", body });
      const data = await response.json();
      if (!response.ok) {
        setUploadStatus("error");
        setUploadMessage(data.error || "Upload failed");
        setError(data.error || "Upload failed");
        return;
      }
      onChange?.(data.asset.url);
      if (onAltChange && !altValue && data.asset.alt) onAltChange(data.asset.alt);
      setUploadStatus("done");
      setUploadName(data.asset.filename || file.name);
      setUploadMessage("Image uploaded successfully");
      window.setTimeout(() => setUploadStatus(""), 2500);
    } catch (err) {
      setUploadStatus("error");
      setUploadMessage(err?.message || "Network error — try again");
      setError(err?.message || "Network error — try again");
    }
  }

  if (compact) {
    return (
      <div className="cms-image-field is-compact">
        <div className="cms-image-preview-box">
          {value ? <img src={value} alt="" /> : <span>No image</span>}
        </div>
        <div>
          <p className="cms-form-section-title" style={{ marginBottom: 8 }}>
            {label}
          </p>
          <div className="cms-actions">
            <label className="cms-btn cms-btn-primary" style={{ cursor: uploading ? "wait" : "pointer", minHeight: 38 }}>
              {uploading ? "Uploading…" : "Upload"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                hidden
                disabled={uploading}
                onChange={uploadFile}
              />
            </label>
            <button type="button" className="cms-btn cms-btn-ghost" style={{ minHeight: 38 }} disabled={uploading} onClick={() => setPickerOpen(true)}>
              Library
            </button>
            {value ? (
              <button type="button" className="cms-btn cms-btn-ghost" style={{ minHeight: 38 }} disabled={uploading} onClick={() => onChange?.("")}>
                Clear
              </button>
            ) : null}
          </div>
          <CmsUploadStatus status={uploadStatus} fileName={uploadName} message={uploadMessage} previewUrl={value} />
          {error && uploadStatus !== "error" ? <p className="cms-error" style={{ marginTop: 8 }}>{error}</p> : null}
        </div>
        <MediaPicker
          open={pickerOpen}
          title={pickerTitle}
          onClose={() => setPickerOpen(false)}
          onSelect={(asset) => {
            onChange?.(asset.url);
            if (onAltChange && !altValue) onAltChange(asset.alt || "");
            setPickerOpen(false);
          }}
        />
      </div>
    );
  }

  return (
    <div className="cms-image-field">
      {hideUrl ? (
        <p className="cms-field" style={{ marginBottom: 8 }}>
          {label}
        </p>
      ) : (
        <label className="cms-field">
          {label}
          <input value={value || ""} onChange={(event) => onChange?.(event.target.value)} placeholder={placeholder} />
        </label>
      )}
      <div className="cms-actions" style={{ marginTop: 4 }}>
        <label className="cms-btn cms-btn-primary" style={{ cursor: uploading ? "wait" : "pointer" }}>
          {uploading ? "Uploading…" : "Upload image"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            hidden
            disabled={uploading}
            onChange={uploadFile}
          />
        </label>
        <button type="button" className="cms-btn cms-btn-ghost" disabled={uploading} onClick={() => setPickerOpen(true)}>
          Choose from library
        </button>
        {value && !hideUrl ? (
          <button type="button" className="cms-btn cms-btn-ghost" disabled={uploading} onClick={() => onChange?.("")}>
            Clear
          </button>
        ) : null}
      </div>
      <CmsUploadStatus status={uploadStatus} fileName={uploadName} message={uploadMessage} previewUrl={value} />
      {error && uploadStatus !== "error" ? <p className="cms-error">{error}</p> : null}
      {value ? (
        <img className="cms-cover-preview" src={value} alt="" />
      ) : hideEmpty ? null : (
        <div className="cms-empty" style={{ margin: "8px 0 0" }}>
          Upload an image or pick one from Media.
        </div>
      )}
      {showAlt ? (
        <label className="cms-field">
          Alt text
          <input value={altValue || ""} onChange={(event) => onAltChange?.(event.target.value)} />
        </label>
      ) : null}
      <MediaPicker
        open={pickerOpen}
        title={pickerTitle}
        onClose={() => setPickerOpen(false)}
        onSelect={(asset) => {
          onChange?.(asset.url);
          if (onAltChange && !altValue) onAltChange(asset.alt || "");
          setPickerOpen(false);
        }}
      />
    </div>
  );
}
