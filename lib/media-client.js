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

/**
 * Upload image/video from the browser.
 * Uses Vercel Blob client upload when available (large videos on live),
 * otherwise falls back to /api/cms/media FormData (local disk).
 */
export async function uploadMediaFile(file, { alt = "" } = {}) {
  if (!file) throw new Error("File is required");

  // 1) Prefer direct-to-Blob client upload (live + large video).
  try {
    const { upload } = await import("@vercel/blob/client");
    const blob = await upload(file.name, file, {
      access: "public",
      handleUploadUrl: "/api/cms/media/upload",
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
    return data.asset;
  } catch (error) {
    // No Blob store / token / localhost completed hook — fall through.
    const msg = String(error?.message || error || "");
    if (/unauthorized|401/i.test(msg)) throw error;
  }

  // 2) Classic server upload (local /uploads, small files).
  const body = new FormData();
  body.append("file", file);
  if (alt) body.append("alt", alt);
  const response = await fetch("/api/cms/media", { method: "POST", body });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Upload failed");
  return data.asset;
}
