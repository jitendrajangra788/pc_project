import { createReadStream, existsSync, statSync } from "fs";
import path from "path";
import { Readable } from "stream";
import { UPLOAD_DIR, guessMimeFromName } from "@/lib/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Serve /uploads/* from disk on every request.
 * `next start` only indexes public/ at boot, so admin uploads after restart
 * otherwise 404 until PM2 is restarted. This route always reads the file.
 */
export async function GET(_request, context) {
  const params = await context.params;
  const parts = Array.isArray(params?.path) ? params.path : [];
  if (!parts.length) {
    return new Response("Not found", { status: 404 });
  }

  // Block path traversal and absolute segments.
  if (parts.some((part) => !part || part === "." || part === ".." || part.includes("\\") || part.includes("\0"))) {
    return new Response("Forbidden", { status: 403 });
  }

  const absolute = path.resolve(UPLOAD_DIR, ...parts);
  const root = path.resolve(UPLOAD_DIR);
  if (absolute !== root && !absolute.startsWith(root + path.sep)) {
    return new Response("Forbidden", { status: 403 });
  }

  if (!existsSync(absolute)) {
    return new Response("Not found", { status: 404 });
  }

  let stat;
  try {
    stat = statSync(absolute);
  } catch {
    return new Response("Not found", { status: 404 });
  }
  if (!stat.isFile()) {
    return new Response("Not found", { status: 404 });
  }

  const mime = guessMimeFromName(absolute, "application/octet-stream");
  const nodeStream = createReadStream(absolute);
  const webStream = Readable.toWeb(nodeStream);

  return new Response(webStream, {
    status: 200,
    headers: {
      "Content-Type": mime,
      "Content-Length": String(stat.size),
      // Avoid `immutable` — browsers that once cached a 404 keep a broken image forever.
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      "X-Content-Type-Options": "nosniff"
    }
  });
}
