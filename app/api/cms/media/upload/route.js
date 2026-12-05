import { handleUpload } from "@vercel/blob/server";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, writeAudit } from "@/lib/cms";
import {
  ALLOWED_MIME,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  isVideoMime,
  resolveUploadMime,
  usesBlobStorage
} from "@/lib/media";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * Client-side Blob upload handshake — needed for large videos on Vercel
 * (serverless request body is capped ~4.5MB without direct-to-Blob).
 */
export async function POST(request) {
  if (!usesBlobStorage()) {
    return jsonError(
      "Live media uploads need Vercel Blob. Create a Blob store and reconnect the project.",
      503
    );
  }

  try {
    const session = await requireAdmin();
    const body = await request.json();

    const json = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        let alt = "";
        let hintedMime = "";
        try {
          const payload = JSON.parse(String(clientPayload || "{}"));
          alt = String(payload.alt || "").trim();
          hintedMime = String(payload.mimeType || "").trim();
        } catch {
          /* ignore */
        }
        const mimeType = resolveUploadMime(hintedMime, pathname) || hintedMime;
        const ok =
          ALLOWED_MIME.has(mimeType) ||
          String(mimeType).startsWith("image/") ||
          String(mimeType).startsWith("video/");
        if (!ok) {
          throw new Error("Only images (JPG, PNG, WebP, GIF, AVIF…) and videos (MP4, WebM, MOV…) are allowed");
        }
        const maximumSizeInBytes =
          isVideoMime(mimeType) || String(mimeType).startsWith("video/")
            ? MAX_VIDEO_BYTES
            : MAX_IMAGE_BYTES;

        return {
          allowedContentTypes: [...ALLOWED_MIME, "image/*", "video/*"],
          maximumSizeInBytes,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({
            userId: session.user.id,
            alt,
            mimeType: mimeType || ""
          })
        };
      },
      onUploadCompleted: async ({ blob, tokenPayload }) => {
        let meta = {};
        try {
          meta = JSON.parse(String(tokenPayload || "{}"));
        } catch {
          meta = {};
        }
        const filename = String(blob.pathname || "").split("/").pop() || "media";
        const mimeType =
          resolveUploadMime(meta.mimeType || blob.contentType || "", filename) ||
          blob.contentType ||
          "application/octet-stream";

        const existing = await prisma.mediaAsset.findFirst({
          where: { url: blob.url },
          select: { id: true }
        });
        if (existing) return;

        const asset = await prisma.mediaAsset.create({
          data: {
            url: blob.url,
            filename,
            alt: meta.alt || null,
            mimeType,
            size: 0
          }
        });

        await writeAudit({
          userId: meta.userId || null,
          action: "media.upload",
          entity: "MediaAsset",
          entityId: asset.id,
          meta: { filename, url: blob.url, via: "blob-client" }
        });
      }
    });

    return Response.json(json);
  } catch (error) {
    if (error?.status === 401) return jsonError("Unauthorized", 401);
    return jsonError(error.message || "Upload token failed", error.status || 400);
  }
}
