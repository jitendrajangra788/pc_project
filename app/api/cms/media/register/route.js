import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, writeAudit } from "@/lib/cms";
import { ALLOWED_MIME, resolveUploadMime, serializeMedia } from "@/lib/media";

export const runtime = "nodejs";

const schema = z.object({
  url: z.string().url(),
  filename: z.string().optional().nullable(),
  mimeType: z.string().optional().nullable(),
  size: z.number().int().nonnegative().optional().nullable(),
  alt: z.string().optional().nullable()
});

/** Ensure a Blob client upload is recorded in MediaAsset (also covers localhost). */
export async function POST(request) {
  try {
    const session = await requireAdmin();
    const body = schema.parse(await request.json());
    const filename =
      String(body.filename || "").trim() ||
      String(body.url).split("?")[0].split("/").pop() ||
      "media";
    const mimeType =
      resolveUploadMime(body.mimeType || "", filename) ||
      body.mimeType ||
      "application/octet-stream";

    if (
      !ALLOWED_MIME.has(mimeType) &&
      !String(mimeType).startsWith("image/") &&
      !String(mimeType).startsWith("video/")
    ) {
      return jsonError("Unsupported media type", 400);
    }

    const existing = await prisma.mediaAsset.findFirst({ where: { url: body.url } });
    if (existing) {
      return Response.json({ asset: serializeMedia(existing) });
    }

    const asset = await prisma.mediaAsset.create({
      data: {
        url: body.url,
        filename,
        alt: body.alt?.trim() || null,
        mimeType,
        size: body.size || 0
      }
    });

    await writeAudit({
      userId: session.user.id,
      action: "media.upload",
      entity: "MediaAsset",
      entityId: asset.id,
      meta: { filename, url: body.url, via: "register" }
    });

    return Response.json({ asset: serializeMedia(asset) }, { status: 201 });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid media payload", 400);
    return jsonError(error.message || "Failed to register media", error.status || 500);
  }
}
