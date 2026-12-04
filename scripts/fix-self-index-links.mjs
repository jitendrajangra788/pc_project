import fs from "fs";
import path from "path";

const map = {
  "services/index.html": "/services",
  "book/index.html": "/book",
  "about/index.html": "/about",
  "contact/index.html": "/contact",
  "amc/index.html": "/amc",
  "faqs/index.html": "/faqs",
  "blog/index.html": "/blog",
  "coming-soon/index.html": "/coming-soon"
};

for (const [rel, dest] of Object.entries(map)) {
  const full = path.join(process.cwd(), rel);
  if (!fs.existsSync(full)) continue;
  let html = fs.readFileSync(full, "utf8");
  const next = html.replace(/href="(?:\.\/)?index\.html(#[^"]*)?"/gi, `href="${dest}$1"`);
  if (next !== html) {
    fs.writeFileSync(full, next);
    console.log("fixed", rel);
  }
}

const blogDir = path.join(process.cwd(), "blog");
for (const name of fs.readdirSync(blogDir)) {
  if (!name.endsWith(".html") || name === "index.html") continue;
  const full = path.join(blogDir, name);
  let html = fs.readFileSync(full, "utf8");
  const next = html.replace(/href="(?:\.\/)?index\.html(#[^"]*)?"/gi, 'href="/blog$1"');
  if (next !== html) {
    fs.writeFileSync(full, next);
    console.log("fixed blog/" + name);
  }
}
