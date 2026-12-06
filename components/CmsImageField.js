"use client";

import { useState } from "react";
import MediaPicker from "@/components/MediaPicker";
import CmsUploadStatus from "@/components/CmsUploadStatus";
import { ACCEPT_IMAGES, uploadMediaFile } from "@/lib/media-client";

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
    setUploadMessage("Uploading image…");
    setError("");
    try {
      const asset = await uploadMediaFile(file, { alt: altValue || "" });
      onChange?.(asset.url);
      if (onAltChange && !altValue && asset.alt) onAltChange(asset.alt);
      setUploadStatus("done");
      setUploadName(asset.filename || file.name);
      setUploadMessage("Image uploaded successfully");
      window.setTimeout(() => setUploadStatus(""), 2500);
    } catch (err) {
      setUploadStatus("error");
      setUploadMessage(err?.message || "Network error — try again");
      setError(err?.message || "Network error — try again");
    }
  }

  const actions = (
    <div className="cms-actions">
      <label className="cms-btn cms-btn-primary" style={{ cursor: uploading ? "wait" : "pointer" }}>
        {uploading ? "Uploading…" : "Upload image"}
        <input type="file" accept={ACCEPT_IMAGES} hidden disabled={uploading} onChange={uploadFile} />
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
  );

  const picker = (
    <MediaPicker
      open={pickerOpen}
      title={pickerTitle}
      accept={ACCEPT_IMAGES}
      imagesOnly
      onClose={() => setPickerOpen(false)}
      onSelect={(asset) => {
        onChange?.(asset.url);
        if (onAltChange && !altValue) onAltChange(asset.alt || "");
        setPickerOpen(false);
      }}
    />
  );

  if (compact) {
    return (
      <div className="cms-image-field is-compact">
        <div className="cms-image-preview-box">{value ? <img src={value} alt="" /> : <span>No image</span>}</div>
        <div>
          <p className="cms-form-section-title" style={{ marginBottom: 8 }}>
            {label}
          </p>
          <div className="cms-actions">
            <label className="cms-btn cms-btn-primary" style={{ cursor: uploading ? "wait" : "pointer", minHeight: 38 }}>
              {uploading ? "Uploading…" : "Upload image"}
              <input type="file" accept={ACCEPT_IMAGES} hidden disabled={uploading} onChange={uploadFile} />
            </label>
            <button type="button" className="cms-btn cms-btn-ghost" style={{ minHeight: 38 }} disabled={uploading} onClick={() => setPickerOpen(true)}>
              Choose from library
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
        {picker}
      </div>
    );
  }

  if (hideUrl) {
    return (
      <div className="cms-image-field is-toolbar">
        <div className="cms-image-toolbar">
          <p className="cms-image-toolbar-label">{label}</p>
          {actions}
        </div>
        <CmsUploadStatus status={uploadStatus} fileName={uploadName} message={uploadMessage} previewUrl={value} />
        {error && uploadStatus !== "error" ? <p className="cms-error">{error}</p> : null}
        {value ? <img className="cms-cover-preview" src={value} alt="" /> : hideEmpty ? null : null}
        {showAlt ? (
          <label className="cms-field">
            Alt text
            <input value={altValue || ""} onChange={(event) => onAltChange?.(event.target.value)} />
          </label>
        ) : null}
        {picker}
      </div>
    );
  }

  return (
    <div className="cms-image-field">
      <div className="cms-image-toolbar">
        <p className="cms-image-toolbar-label">{label}</p>
        {actions}
      </div>
      <label className="cms-field" style={{ margin: 0 }}>
        Image URL
        <input value={value || ""} onChange={(event) => onChange?.(event.target.value)} placeholder={placeholder} />
      </label>
      <CmsUploadStatus status={uploadStatus} fileName={uploadName} message={uploadMessage} previewUrl={value} />
      {error && uploadStatus !== "error" ? <p className="cms-error">{error}</p> : null}
      {value ? (
        <img className="cms-cover-preview" src={value} alt="" />
      ) : hideEmpty ? null : (
        <div className="cms-empty" style={{ margin: "0" }}>
          Upload JPG, PNG, WebP, GIF, AVIF… or pick from Media.
        </div>
      )}
      {showAlt ? (
        <label className="cms-field">
          Alt text
          <input value={altValue || ""} onChange={(event) => onAltChange?.(event.target.value)} />
        </label>
      ) : null}
      {picker}
    </div>
  );
}
