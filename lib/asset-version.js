import crypto from "crypto";
import fs from "fs";
import path from "path";

const cache = new Map();
const FALLBACK_VERSION = String(Date.now());

/**
 * "/css/styles.css" → "/css/styles.css?v=<content hash>".
 * The hash changes whenever the file in public/ changes, so browsers never keep stale CSS.
 */
export function versionedAsset(publicPath) {
  const filePath = path.join(process.cwd(), "public", publicPath.replace(/^\//, ""));
  try {
    const { mtimeMs, size } = fs.statSync(filePath);
    const hit = cache.get(filePath);
    if (hit && hit.mtimeMs === mtimeMs && hit.size === size) return hit.href;
    const hash = crypto.createHash("md5").update(fs.readFileSync(filePath)).digest("hex").slice(0, 10);
    const href = `${publicPath}?v=${hash}`;
    cache.set(filePath, { mtimeMs, size, href });
    return href;
  } catch {
    return `${publicPath}?v=${FALLBACK_VERSION}`;
  }
}
