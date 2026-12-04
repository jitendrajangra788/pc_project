import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { randomBytes } from "crypto";

export const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif"
]);

const EXT_BY_MIME = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif"
};

export async function ensureUploadDir() {
  await mkdir(UPLOAD_DIR, { recursive: true });
}

export function sanitizeBaseName(name) {
  return String(name || "image")
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 48) || "image";
}

export function buildUploadFilename(originalName, mimeType) {
  const ext = EXT_BY_MIME[mimeType] || path.extname(originalName || "").toLowerCase() || ".bin";
  const base = sanitizeBaseName(originalName);
  const stamp = randomBytes(4).toString("hex");
  return `${base}-${Date.now()}-${stamp}${ext}`;
}

export async function optimizeUploadBuffer(buffer, mimeType) {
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

    if (mimeType === "image/png") {
      const out = await pipeline.png({ compressionLevel: 9, palette: true, quality: 80 }).toBuffer();
      return out.length < buffer.length ? out : buffer;
    }
    if (mimeType === "image/webp") {
      const out = await pipeline.webp({ quality: 76 }).toBuffer();
      return out.length < buffer.length ? out : buffer;
    }
    if (mimeType === "image/gif") {
      return buffer;
    }
    const out = await pipeline.jpeg({ quality: 74, mozjpeg: true, progressive: true }).toBuffer();
    return out.length < buffer.length ? out : buffer;
  } catch (error) {
    console.error("image optimize failed", error);
    return buffer;
  }
}

export async function saveUploadBuffer(filename, buffer) {
  await ensureUploadDir();
  const absolute = path.join(UPLOAD_DIR, filename);
  await writeFile(absolute, buffer);
  return `/uploads/${filename}`;
}

export async function removeUploadFile(url) {
  if (!url || !url.startsWith("/uploads/")) return;
  const filename = path.basename(url);
  if (!filename || filename.includes("..")) return;
  try {
    await unlink(path.join(UPLOAD_DIR, filename));
  } catch {
    // Missing file is fine when cleaning DB rows.
  }
}

export function serializeMedia(asset) {
  return {
    id: asset.id,
    url: asset.url,
    filename: asset.filename,
    alt: asset.alt || "",
    mimeType: asset.mimeType || "",
    size: asset.size || 0,
    createdAt: asset.createdAt
  };
}

export function formatBytes(size) {
  const n = Number(size) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}
