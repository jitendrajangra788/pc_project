import { formatBytes as formatBytesShared } from "./media-format";

export function formatBytes(size) {
  return formatBytesShared(size);
}

export const ACCEPT_MEDIA =
  "image/jpeg,image/jpg,image/png,image/webp,image/gif,image/avif,image/bmp,image/heic,image/heif,video/mp4,video/webm,video/ogg,video/quicktime,.jpg,.jpeg,.png,.webp,.gif,.avif,.bmp,.heic,.heif,.mp4,.webm,.ogv,.mov,.avi,.mkv";

export const ACCEPT_IMAGES =
  "image/jpeg,image/jpg,image/png,image/webp,image/gif,image/avif,image/bmp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.gif,.avif,.bmp,.heic,.heif";

export const ACCEPT_VIDEOS =
  "video/mp4,video/webm,video/ogg,video/quicktime,.mp4,.webm,.ogv,.mov,.avi,.mkv";

export function isVideoFile(fileOrMime) {
  if (!fileOrMime) return false;
  if (typeof fileOrMime === "string") {
    return fileOrMime.startsWith("video/") || /\.(mp4|webm|ogv|mov|avi|mkv)(\?|$)/i.test(fileOrMime);
  }
  return String(fileOrMime.type || "").startsWith("video/");
}

/** True when this build is meant to use Vercel Blob client uploads first. */
function shouldTryBlobUpload() {
  if (typeof process !== "undefined" && process.env.NEXT_PUBLIC_USE_BLOB_UPLOADS === "1") {
    return true;
  }
  if (typeof process !== "undefined" && process.env.NEXT_PUBLIC_USE_BLOB_UPLOADS === "0") {
    return false;
  }
  // Default: Blob only on Vercel hosts. AWS/EC2 uses disk FormData.
  if (typeof window !== "undefined") {
    const host = String(window.location.hostname || "");
    return host.endsWith(".vercel.app");
  }
  return false;
}

/**
 * Upload image/video from the browser.
 * On AWS/disk: POST /api/cms/media (FormData).
 * On Vercel (or NEXT_PUBLIC_USE_BLOB_UPLOADS=1): Blob client upload first,
 * then FormData fallback for small images.
 */
export async function uploadMediaFile(file, { alt = "" } = {}) {
  if (!file) throw new Error("File is required");
  const video = isVideoFile(file);

  if (shouldTryBlobUpload()) {
    try {
      const { upload } = await import("@vercel/blob/client");
      const blob = await upload(file.name, file, {
        access: "public",
        handleUploadUrl: "/api/cms/media/upload",
        multipart: video || file.size > 4 * 1024 * 1024,
        contentType: file.type || undefined,
        clientPayload: JSON.stringify({
          alt: alt || "",
          mimeType: file.type || ""
        })
      });
      const filename = String(blob.pathname || file.name).split("/").pop() || file.name;
      const register = await fetch("/api/cms/media/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: blob.url,
          filename,
          mimeType: file.type || "",
          size: file.size || 0,
          alt: alt || ""
        })
      });
      const data = await register.json();
      if (!register.ok) throw new Error(data.error || "Failed to save uploaded media");
      return { ...data.asset, isVideo: data.asset.isVideo || video };
    } catch (error) {
      const msg = String(error?.message || error || "");
      if (/unauthorized|401|forbidden|403|not allowed|too large|maximum/i.test(msg)) {
        throw error instanceof Error ? error : new Error(msg);
      }
      // Vercel serverless body ~4.5 MB — large video has no FormData fallback there.
      if (video || file.size > 4.5 * 1024 * 1024) {
        throw error instanceof Error
          ? error
          : new Error(msg || "Video upload failed — check Vercel Blob is connected");
      }
    }
  }

  // Disk / AWS (and small-image Blob fallback): classic server upload.
  const body = new FormData();
  body.append("file", file);
  if (alt) body.append("alt", alt);
  const response = await fetch("/api/cms/media", { method: "POST", body });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Upload failed");
  return data.asset;
}
