import { mkdir, readdir, stat, unlink, writeFile } from "fs/promises";
import path from "path";
import { randomBytes } from "crypto";
import { prisma } from "./prisma";

export const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
export const SITE_IMAGES_DIR = path.join(process.cwd(), "public", "images");
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif"
]);

/** Vercel serverless FS is read-only — use Blob when token is present. */
export function usesBlobStorage() {
  return Boolean(String(process.env.BLOB_READ_WRITE_TOKEN || "").trim());
}

const EXT_BY_MIME = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif"
};

const MIME_BY_EXT = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif"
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

function mimeFromUploadName(filename) {
  const ext = path.extname(String(filename || "")).toLowerCase();
  return MIME_BY_EXT[ext] || "application/octet-stream";
}

export async function saveUploadBuffer(filename, buffer, mimeType = "") {
  if (usesBlobStorage()) {
    const { put } = await import("@vercel/blob");
    const blob = await put(`uploads/${filename}`, buffer, {
      access: "public",
      addRandomSuffix: false,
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
  return {
    id: asset.id,
    url: asset.url,
    filename: asset.filename,
    alt: asset.alt || "",
    mimeType: asset.mimeType || "",
    size: asset.size || 0,
    createdAt: asset.createdAt ? new Date(asset.createdAt).toISOString() : null
  };
}

function mimeFromFilename(filename) {
  const ext = path.extname(String(filename || "")).toLowerCase();
  return MIME_BY_EXT[ext] || "image/jpeg";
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
