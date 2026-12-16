import https from "node:https";
import sharp from "sharp";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const WP_IP = process.env.WP_MEDIA_IP || "82.112.239.211";
const WP_HOST = process.env.WP_MEDIA_HOST || "skypc.in";

function fetchWpMedia(relPath) {
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        host: WP_IP,
        servername: WP_HOST,
        path: `/wp-content/${relPath}`,
        method: "GET",
        headers: {
          Host: WP_HOST,
          Accept: "image/*,*/*",
          "User-Agent": "SKYPC-WP-Media-Proxy/1.0"
        },
        rejectUnauthorized: false,
        timeout: 25000
      },
      (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          resolve({
            status: res.statusCode || 502,
            contentType: res.headers["content-type"] || "application/octet-stream",
            body: Buffer.concat(chunks)
          });
        });
      }
    );
    req.on("error", reject);
    req.on("timeout", () => {
      req.destroy();
      reject(new Error("timeout"));
    });
    req.end();
  });
}

async function optimizeImage(body, contentType, maxWidth) {
  if (!Buffer.isBuffer(body) || body.length < 40_000) {
    return { body, contentType };
  }
  if (!/^image\/(jpeg|jpg|png|webp|gif)/i.test(String(contentType || ""))) {
    return { body, contentType };
  }
  try {
    const width = Math.min(Math.max(Number(maxWidth) || 960, 320), 1600);
    const pipeline = sharp(body, { failOn: "none" })
      .rotate()
      .resize({ width, withoutEnlargement: true });

    // Prefer WebP for large photos — big PSI win vs multi‑MB PNGs.
    const out = await pipeline.webp({ quality: 72, effort: 4 }).toBuffer();
    if (out.length && out.length < body.length) {
      return { body: out, contentType: "image/webp" };
    }
  } catch (error) {
    console.error("wp-media optimize failed", error?.message || error);
  }
  return { body, contentType };
}

/**
 * Proxy old WordPress media so blog images work on www (Next.js).
 * Large images are resized/compressed for PageSpeed.
 * /api/wp-media/uploads/2026/06/photo.webp
 */
export async function GET(request, context) {
  const parts = context?.params?.path;
  const segments = Array.isArray(parts) ? parts : parts ? [parts] : [];
  if (!segments.length) {
    return NextResponse.json({ error: "Missing path" }, { status: 400 });
  }
  if (segments.some((s) => String(s).includes(".."))) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 });
  }

  const rel = segments.map((s) => encodeURIComponent(String(s))).join("/");
  const maxWidth = request?.nextUrl?.searchParams?.get("w") || "960";

  try {
    const upstream = await fetchWpMedia(rel);
    if (upstream.status >= 400) {
      return NextResponse.json(
        { error: "Media not found", status: upstream.status },
        { status: upstream.status === 404 ? 404 : 502 }
      );
    }
    const optimized = await optimizeImage(upstream.body, upstream.contentType, maxWidth);
    return new NextResponse(optimized.body, {
      status: 200,
      headers: {
        "Content-Type": optimized.contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff"
      }
    });
  } catch (error) {
    console.error("wp-media proxy failed", error);
    return NextResponse.json({ error: "Proxy failed" }, { status: 502 });
  }
}
