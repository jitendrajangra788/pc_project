import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, writeAudit } from "@/lib/cms";
import {
  ALLOWED_MIME,
  MAX_UPLOAD_BYTES,
  buildUploadFilename,
  ensureSiteImagesInMedia,
  optimizeUploadBuffer,
  removeUploadFile,
  saveUploadBuffer,
  serializeMedia
} from "@/lib/media";

export const runtime = "nodejs";

export async function GET(request) {
  try {
    await requireAdmin();
    // Keep library stocked with /public/images on live (even before Blob uploads).
    await ensureSiteImagesInMedia();
    const { searchParams } = new URL(request.url);
    const q = String(searchParams.get("q") || "").trim();
    const assets = await prisma.mediaAsset.findMany({
      where: q
        ? {
            OR: [
              { filename: { contains: q } },
              { alt: { contains: q } },
              { url: { contains: q } }
            ]
          }
        : undefined,
      orderBy: { createdAt: "desc" }
    });
    return Response.json({ assets: assets.map(serializeMedia) });
  } catch (error) {
    return jsonError(error.message || "Failed to load media", error.status || 500);
  }
}

export async function POST(request) {
  try {
    const session = await requireAdmin();
    const form = await request.formData();
    const file = form.get("file");
    const alt = String(form.get("alt") || "").trim();

    if (!file || typeof file === "string" || typeof file.arrayBuffer !== "function") {
      return jsonError("Image file is required", 400);
    }

    const originalName = String(file.name || "image");
    const lowerName = originalName.toLowerCase();
    const mimeFromExt =
      lowerName.endsWith(".jpg") || lowerName.endsWith(".jpeg")
        ? "image/jpeg"
        : lowerName.endsWith(".png")
          ? "image/png"
          : lowerName.endsWith(".webp")
            ? "image/webp"
            : lowerName.endsWith(".gif")
              ? "image/gif"
              : "";
    const mimeType = ALLOWED_MIME.has(String(file.type || ""))
      ? String(file.type)
      : mimeFromExt;

    if (!ALLOWED_MIME.has(mimeType)) {
      return jsonError("Only JPG, PNG, WebP or GIF images are allowed", 400);
    }

    const size = Number(file.size || 0);
    if (!size || size > MAX_UPLOAD_BYTES) {
      return jsonError("Image must be under 5 MB", 400);
    }

    const raw = Buffer.from(await file.arrayBuffer());
    const buffer = await optimizeUploadBuffer(raw, mimeType);
    const filename = buildUploadFilename(originalName, mimeType);
    const url = await saveUploadBuffer(filename, buffer, mimeType);

    const asset = await prisma.mediaAsset.create({
      data: {
        url,
        filename,
        alt: alt || null,
        mimeType,
        size: buffer.length
      }
    });

    await writeAudit({
      userId: session.user.id,
      action: "media.upload",
      entity: "MediaAsset",
      entityId: asset.id,
      meta: { filename, size: buffer.length, originalSize: size }
    });

    return Response.json({ asset: serializeMedia(asset) }, { status: 201 });
  } catch (error) {
    return jsonError(error.message || "Failed to upload media", error.status || 500);
  }
}

const patchSchema = z.object({
  id: z.string().min(1),
  alt: z.string().optional().nullable()
});

export async function PATCH(request) {
  try {
    const session = await requireAdmin();
    const body = patchSchema.parse(await request.json());
    const asset = await prisma.mediaAsset.update({
      where: { id: body.id },
      data: { alt: body.alt?.trim() || null }
    });
    await writeAudit({
      userId: session.user.id,
      action: "media.update",
      entity: "MediaAsset",
      entityId: asset.id
    });
    return Response.json({ asset: serializeMedia(asset) });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid media payload", 400);
    return jsonError(error.message || "Failed to update media", error.status || 500);
  }
}

export async function DELETE(request) {
  try {
    const session = await requireAdmin();
    const { searchParams } = new URL(request.url);
    const id = String(searchParams.get("id") || "").trim();
    if (!id) return jsonError("Media id is required", 400);

    const existing = await prisma.mediaAsset.findUnique({ where: { id } });
    if (!existing) return jsonError("Media not found", 404);

    // Site catalogue images under /images stay in the repo — block delete.
    if (String(existing.url || "").startsWith("/images/")) {
      return jsonError("Site images cannot be deleted from the library. Remove uploads only.", 403);
    }

    await removeUploadFile(existing.url);
    await prisma.mediaAsset.delete({ where: { id } });

    await writeAudit({
      userId: session.user.id,
      action: "media.delete",
      entity: "MediaAsset",
      entityId: id,
      meta: { filename: existing.filename }
    });

    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error.message || "Failed to delete media", error.status || 500);
  }
}
