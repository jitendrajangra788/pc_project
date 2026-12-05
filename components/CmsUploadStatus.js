"use client";

/**
 * Visible upload feedback — uploading / done / error.
 * status: "" | "uploading" | "done" | "error"
 */
export default function CmsUploadStatus({ status = "", fileName = "", message = "", previewUrl = "" }) {
  if (!status) return null;

  const title =
    status === "uploading"
      ? "Uploading…"
      : status === "done"
        ? "Upload done"
        : "Upload failed";

  const detail =
    message ||
    (status === "uploading"
      ? fileName
        ? `Sending ${fileName}`
        : "Please wait — do not close this window"
      : status === "done"
        ? fileName
          ? `${fileName} saved`
          : "Image saved successfully"
        : message || "Try again with JPG, PNG, WebP or GIF under 5 MB");

  return (
    <div className={`cms-upload-status is-${status}`} role="status" aria-live="polite">
      <div className="cms-upload-status-main">
        {status === "uploading" ? <span className="cms-upload-spinner" aria-hidden="true" /> : null}
        {status === "done" && previewUrl ? (
          /\.(mp4|webm|ogv|mov|avi|mkv)(\?|$)/i.test(previewUrl) ? (
            <video className="cms-upload-thumb" src={previewUrl} muted playsInline preload="metadata" />
          ) : (
            <img className="cms-upload-thumb" src={previewUrl} alt="" />
          )
        ) : null}
        <div>
          <strong>{title}</strong>
          <p>{detail}</p>
        </div>
      </div>
      {status === "uploading" ? <div className="cms-upload-bar" aria-hidden="true" /> : null}
    </div>
  );
}
