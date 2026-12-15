import https from "node:https";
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

/**
 * Proxy old WordPress media so blog images work on www (Next.js).
 * /api/wp-media/uploads/2026/06/photo.webp
 */
export async function GET(_request, context) {
  const parts = context?.params?.path;
  const segments = Array.isArray(parts) ? parts : parts ? [parts] : [];
  if (!segments.length) {
    return NextResponse.json({ error: "Missing path" }, { status: 400 });
  }
  if (segments.some((s) => String(s).includes(".."))) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 });
  }

  const rel = segments.map((s) => encodeURIComponent(String(s))).join("/");

  try {
    const upstream = await fetchWpMedia(rel);
    if (upstream.status >= 400) {
      return NextResponse.json(
        { error: "Media not found", status: upstream.status },
        { status: upstream.status === 404 ? 404 : 502 }
      );
    }
    return new NextResponse(upstream.body, {
      status: 200,
      headers: {
        "Content-Type": upstream.contentType,
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800"
      }
    });
  } catch (error) {
    console.error("wp-media proxy failed", error);
    return NextResponse.json({ error: "Proxy failed" }, { status: 502 });
  }
}
