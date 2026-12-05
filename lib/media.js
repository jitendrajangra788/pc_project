import { mkdir, readdir, stat, unlink, writeFile } from "fs/promises";
import path from "path";
import { randomBytes } from "crypto";
import { prisma } from "./prisma";

export const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
export const SITE_IMAGES_DIR = path.join(process.cwd(), "public", "images");

export const MAX_IMAGE_BYTES = 12 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 80 * 1024 * 1024;
/** @deprecated use MAX_IMAGE_BYTES / MAX_VIDEO_BYTES */
export const MAX_UPLOAD_BYTES = MAX_IMAGE_BYTES;

export const IMAGE_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "image/bmp",
  "image/heic",
  "image/heif",
  "image/x-png"
]);

export const VIDEO_MIME = new Set([
  "video/mp4",
  "video/webm",
  "video/ogg",
  "video/quicktime",
  "video/x-msvideo",
  "video/x-matroska"
]);

export const ALLOWED_MIME = new Set([...IMAGE_MIME, ...VIDEO_MIME]);

export const ACCEPT_MEDIA =
  "image/jpeg,image/jpg,image/png,image/webp,image/gif,image/avif,image/bmp,image/heic,image/heif,video/mp4,video/webm,video/ogg,video/quicktime,.jpg,.jpeg,.png,.webp,.gif,.avif,.bmp,.heic,.heif,.mp4,.webm,.ogv,.mov,.avi,.mkv";

export const ACCEPT_IMAGES =
  "image/jpeg,image/jpg,image/png,image/webp,image/gif,image/avif,image/bmp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.gif,.avif,.bmp,.heic,.heif";

export const ACCEPT_VIDEOS =
  "video/mp4,video/webm,video/ogg,video/quicktime,.mp4,.webm,.ogv,.mov,.avi,.mkv";

/** Vercel serverless FS is read-only — use Blob when token is present. */
export function usesBlobStorage() {
  return Boolean(String(process.env.BLOB_READ_WRITE_TOKEN || "").trim());
}

export function isVideoMime(mimeType) {
  return VIDEO_MIME.has(String(mimeType || "").toLowerCase()) || String(mimeType || "").startsWith("video/");
}

export function isImageMime(mimeType) {
  return IMAGE_MIME.has(String(mimeType || "").toLowerCase()) || String(mimeType || "").startsWith("image/");
}

export function maxBytesForMime(mimeType) {
  return isVideoMime(mimeType) ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
}

const EXT_BY_MIME = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
  "image/bmp": ".bmp",
  "image/heic": ".heic",
  "image/heif": ".heif",
  "image/x-png": ".png",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/ogg": ".ogv",
  "video/quicktime": ".mov",
  "video/x-msvideo": ".avi",
  "video/x-matroska": ".mkv"
};

const MIME_BY_EXT = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".bmp": "image/bmp",
  ".heic": "image/heic",
  ".heif": "image/heif",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".ogv": "video/ogg",
  ".ogg": "video/ogg",
  ".mov": "video/quicktime",
  ".avi": "video/x-msvideo",
  ".mkv": "video/x-matroska"
};

export async function ensureUploadDir() {
  await mkdir(UPLOAD_DIR, { recursive: true });
}

export function sanitizeBaseName(name) {
  return (
    String(name || "media")
      .toLowerCase()
      .replace(/\.[a-z0-9]+$/i, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 48) || "media"
  );
}

export function guessMimeFromName(originalName, fallback = "") {
  const ext = path.extname(String(originalName || "")).toLowerCase();
  return MIME_BY_EXT[ext] || fallback || "";
}

export function resolveUploadMime(fileType, originalName) {
  const typed = String(fileType || "").toLowerCase();
  if (ALLOWED_MIME.has(typed)) return typed;
  if (typed.startsWith("image/") || typed.startsWith("video/")) {
    // Some browsers send odd image/* aliases — accept if we know the extension.
    const fromName = guessMimeFromName(originalName);
    if (fromName && ALLOWED_MIME.has(fromName)) return fromName;
  }
  return guessMimeFromName(originalName);
}

export function buildUploadFilename(originalName, mimeType) {
  const ext = EXT_BY_MIME[mimeType] || path.extname(originalName || "").toLowerCase() || ".bin";
  const base = sanitizeBaseName(originalName);
  const stamp = randomBytes(4).toString("hex");
  return `${base}-${Date.now()}-${stamp}${ext}`;
}

export async function optimizeUploadBuffer(buffer, mimeType) {
  if (!isImageMime(mimeType) || isVideoMime(mimeType)) return buffer;
  // Skip formats sharp may not rewrite reliably.
  if (["image/gif", "image/avif", "image/bmp", "image/heic", "image/heif"].includes(mimeType)) {
    return buffer;
  }
  try {
    const sharp = (await import("sharp")).default;
    const image = sharp(buffer, { animated: mimeType === "image/gif" }).rotate();
    const meta = await image.metadata();
    const width = meta.width || 0;
    const height = meta.height || 0;
    const needsResize = width > 1600 || height > 1600;
    let pipeline = image;
    if (needsResize) {
      pipeline = pipeline.resize({
        width: 1600,
        height: 1600,
        fit: "inside",
        withoutEnlargement: true
      });
    }

    if (mimeType === "image/png" || mimeType === "image/x-png") {
      const out = await pipeline.png({ compressionLevel: 9, palette: true, quality: 80 }).toBuffer();
      return out.length < buffer.length ? out : buffer;
    }
    if (mimeType === "image/webp") {
      const out = await pipeline.webp({ quality: 76 }).toBuffer();
      return out.length < buffer.length ? out : buffer;
    }
    const out = await pipeline.jpeg({ quality: 74, mozjpeg: true, progressive: true }).toBuffer();
    return out.length < buffer.length ? out : buffer;
  } catch (error) {
    console.error("image optimize failed", error);
    return buffer;
  }
}

function mimeFromUploadName(filename) {
  return guessMimeFromName(filename, "application/octet-stream");
}

export async function saveUploadBuffer(filename, buffer, mimeType = "") {
  if (usesBlobStorage()) {
    const { put } = await import("@vercel/blob");
    const blob = await put(`uploads/${filename}`, buffer, {
      access: "public",
      addRandomSuffix: true,
      multipart: isVideoMime(mimeType) || buffer.length > 4 * 1024 * 1024,
      contentType: mimeType || mimeFromUploadName(filename),
      token: process.env.BLOB_READ_WRITE_TOKEN
    });
    return blob.url;
  }

  if (process.env.VERCEL) {
    throw new Error(
      "Live uploads need Vercel Blob. In Vercel → Storage → create Blob store, then redeploy (BLOB_READ_WRITE_TOKEN)."
    );
  }

  await ensureUploadDir();
  const absolute = path.join(UPLOAD_DIR, filename);
  await writeFile(absolute, buffer);
  return `/uploads/${filename}`;
}

export async function removeUploadFile(url) {
  const value = String(url || "").trim();
  if (!value) return;

  if (usesBlobStorage() && /^https?:\/\//i.test(value)) {
    try {
      const { del } = await import("@vercel/blob");
      await del(value, { token: process.env.BLOB_READ_WRITE_TOKEN });
    } catch {
      // Missing remote object is fine when cleaning DB rows.
    }
    return;
  }

  if (!value.startsWith("/uploads/")) return;
  const filename = path.basename(value);
  if (!filename || filename.includes("..")) return;
  try {
    await unlink(path.join(UPLOAD_DIR, filename));
  } catch {
    // Missing file is fine when cleaning DB rows.
  }
}

export function serializeMedia(asset) {
  const mimeType = asset.mimeType || "";
  return {
    id: asset.id,
    url: asset.url,
    filename: asset.filename,
    alt: asset.alt || "",
    mimeType,
    isVideo: isVideoMime(mimeType) || /\.(mp4|webm|ogv|mov|avi|mkv)(\?|$)/i.test(String(asset.url || "")),
    size: asset.size || 0,
    createdAt: asset.createdAt ? new Date(asset.createdAt).toISOString() : null
  };
}

function mimeFromFilename(filename) {
  return guessMimeFromName(filename, "image/jpeg");
}

/** Index /public/images into MediaAsset so Media Library is not empty. */
export async function ensureSiteImagesInMedia() {
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) return [];

    const existing = await prisma.mediaAsset.findMany({
      orderBy: { createdAt: "desc" }
    });
    const have = new Set(existing.map((row) => row.url));

    let files = [];
    try {
      files = (await readdir(SITE_IMAGES_DIR)).filter((file) => MIME_BY_EXT[path.extname(file).toLowerCase()]);
    } catch (error) {
      console.error("site images scan failed", error);
      return existing;
    }

    const missing = files.filter((file) => !have.has(`/images/${file}`));
    if (missing.length === 0) return existing;

    for (const file of missing) {
      const url = `/images/${file}`;
      const absolute = path.join(SITE_IMAGES_DIR, file);
      const info = await stat(absolute).catch(() => null);
      if (!info?.isFile()) continue;
      const already = await prisma.mediaAsset.findFirst({ where: { url }, select: { id: true } });
      if (already) continue;
      await prisma.mediaAsset.create({
        data: {
          url,
          filename: file,
          alt: file.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
          mimeType: mimeFromFilename(file),
          size: info.size || 0
        }
      });
    }

    return prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  } catch (error) {
    console.error("media ensure failed", error);
    return prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } }).catch(() => []);
  }
}

export function formatBytes(size) {
  const n = Number(size) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}
