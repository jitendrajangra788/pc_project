import fs from "fs";
import path from "path";

const root = process.cwd();
const skipDirs = new Set(["node_modules", ".next", ".git", "admin"]);

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    if (skipDirs.has(name)) continue;
    const full = path.join(dir, name);
    const st = fs.statSync(full);
    if (st.isDirectory()) walk(full, out);
    else if (name.endsWith(".html")) out.push(full);
  }
  return out;
}

function absolutize(html, fileRel) {
  let next = html;
  const inSubdir = fileRel.includes("/") || fileRel.includes("\\");

  // Assets
  next = next.replace(/(src|href|poster)="(?:\.\.\/)+(images|css|js)\//gi, '$1="/$2/');
  next = next.replace(/(src|href|poster)="(?:\.\/)?(images|css|js)\//gi, '$1="/$2/');

  // Home
  next = next.replace(/href="(?:\.\.\/)+index\.html(#[^"]*)?"/gi, 'href="/$1"');
  if (!inSubdir) {
    next = next.replace(/href="(?:\.\/)?index\.html(#[^"]*)?"/gi, 'href="/$1"');
  }

  const sections = [
    "services",
    "book",
    "about",
    "contact",
    "amc",
    "faqs",
    "blog",
    "coming-soon",
    "account",
    "admin"
  ];
  for (const section of sections) {
    next = next.replace(
      new RegExp(`href="(?:\\.\\.\\/)*(?:\\.\\/)?${section}\\/index\\.html(#[^"]*)?"`, "gi"),
      `href="/${section}$1"`
    );
  }

  next = next.replace(/href="(?:\.\.\/)*blog\/([a-z0-9-]+)\.html(#[^"]*)?"/gi, 'href="/blog/$1$2"');
  next = next.replace(/href="admin\/index\.html"/gi, 'href="/admin"');

  // Module imports in inline scripts
  next = next.replace(
    /from\s+["'](?:\.\.\/)*js\/main\.js(\?v=\d+)?["']/g,
    'from "/js/main.js$1"'
  );
  next = next.replace(/src="(?:\.\.\/)*js\/main\.js(\?v=\d+)?"/g, 'src="/js/main.js$1"');

  return next;
}

const files = walk(root);
let changed = 0;
for (const full of files) {
  const rel = path.relative(root, full).replace(/\\/g, "/");
  const before = fs.readFileSync(full, "utf8");
  const after = absolutize(before, rel);
  if (after !== before) {
    fs.writeFileSync(full, after);
    changed += 1;
    console.log("updated", rel);
  }
}
console.log("done", changed, "files");
