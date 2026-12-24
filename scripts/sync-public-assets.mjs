import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pairs = [
  ["js", "public/js"],
  ["css", "public/css"]
];

/** Turbopack can drop CSS rules when a UTF-8 BOM sits before :root — strip on every sync. */
const BOM = Buffer.from([0xef, 0xbb, 0xbf]);
const STRIP_EXT = new Set([".css", ".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx", ".json", ".html"]);

function hasBom(buf) {
  return buf.length >= 3 && buf[0] === BOM[0] && buf[1] === BOM[1] && buf[2] === BOM[2];
}

function stripBomTree(dir) {
  if (!fs.existsSync(dir)) return 0;
  let stripped = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      stripped += stripBomTree(full);
      continue;
    }
    if (!STRIP_EXT.has(path.extname(entry.name).toLowerCase())) continue;
    const buf = fs.readFileSync(full);
    if (!hasBom(buf)) continue;
    fs.writeFileSync(full, buf.subarray(3));
    stripped += 1;
    console.log(`stripped UTF-8 BOM ${path.relative(root, full)}`);
  }
  return stripped;
}

/**
 * The dev server keeps serving public/ while this runs, so never delete the folder first:
 * a request landing in that gap gets a 404 and the page renders without CSS.
 * Each file is written to a temp name and renamed over the old one (atomic on the same disk).
 */
function syncFile(from, to) {
  const next = fs.readFileSync(from);
  if (fs.existsSync(to)) {
    const current = fs.readFileSync(to);
    if (current.equals(next)) return false;
  }
  const tmp = `${to}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, next);
  try {
    fs.renameSync(tmp, to);
  } catch {
    fs.copyFileSync(tmp, to);
    fs.rmSync(tmp, { force: true });
  }
  return true;
}

function syncDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  const keep = new Set();
  let changed = 0;
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    keep.add(entry.name);
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) changed += syncDir(from, to);
    else if (syncFile(from, to)) changed += 1;
  }
  for (const entry of fs.readdirSync(dest, { withFileTypes: true })) {
    if (keep.has(entry.name) || entry.name.startsWith(".")) continue;
    fs.rmSync(path.join(dest, entry.name), { recursive: true, force: true });
    changed += 1;
  }
  return changed;
}

for (const [fromRel, toRel] of pairs) {
  const from = path.join(root, fromRel);
  const to = path.join(root, toRel);
  if (!fs.existsSync(from)) continue;
  stripBomTree(from);
  const changed = syncDir(from, to);
  console.log(`synced ${fromRel} -> ${toRel} (${changed} changed)`);
}
