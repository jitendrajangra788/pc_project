"use client";

import { useRef, useState } from "react";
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
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const uploading = uploadStatus === "uploading";

  async function handleFile(file) {
    if (!file) return;
    if (!String(file.type || "").startsWith("image/") && !/\.(jpe?g|png|webp|gif|avif|bmp|heic|heif)$/i.test(file.name || "")) {
      setError("Use JPG, PNG, WebP, GIF or AVIF");
      setUploadStatus("error");
      setUploadMessage("Unsupported file type");
      return;
    }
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
      setUploadMessage("Image uploaded — click Publish to push live");
      window.setTimeout(() => setUploadStatus(""), 2800);
    } catch (err) {
      setUploadStatus("error");
      setUploadMessage(err?.message || "Network error — try again");
      setError(err?.message || "Network error — try again");
    }
  }

  async function uploadFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    await handleFile(file);
  }

  function onDrop(event) {
    event.preventDefault();
    event.stopPropagation();
    setDragOver(false);
    if (uploading) return;
    const file = event.dataTransfer?.files?.[0];
    void handleFile(file);
  }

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
        setUploadStatus("done");
        setUploadName(asset.filename || "library");
        setUploadMessage("Image selected from library");
        window.setTimeout(() => setUploadStatus(""), 2000);
      }}
    />
  );

  if (compact) {
    return (
      <div className="cms-image-field is-compact">
        <p className="cms-image-compact-label">{label}</p>
        <div
          className={`cms-image-preview-box${dragOver ? " is-drag" : ""}${uploading ? " is-busy" : ""}`}
          onDragEnter={(event) => {
            event.preventDefault();
            setDragOver(true);
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => !uploading && fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              fileInputRef.current?.click();
            }
          }}
        >
          {value ? <img src={value} alt="" /> : <span>Drop image here or click to upload</span>}
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPT_IMAGES}
            hidden
            disabled={uploading}
            onChange={uploadFile}
          />
        </div>
        <div className="cms-image-btn-row">
          <button
            type="button"
            className="cms-btn cms-btn-primary cms-btn-compact"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? "Uploading…" : "Upload"}
          </button>
          <button
            type="button"
            className="cms-btn cms-btn-ghost cms-btn-compact"
            disabled={uploading}
            onClick={() => setPickerOpen(true)}
          >
            Library
          </button>
          {value ? (
            <button
              type="button"
              className="cms-btn cms-btn-danger-ghost cms-btn-compact"
              disabled={uploading}
              onClick={() => onChange?.("")}
            >
              Clear
            </button>
          ) : null}
        </div>
        <CmsUploadStatus status={uploadStatus} fileName={uploadName} message={uploadMessage} previewUrl={value} />
        {error && uploadStatus !== "error" ? (
          <p className="cms-error" style={{ marginTop: 8 }}>
            {error}
          </p>
        ) : null}
        {picker}
      </div>
    );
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
