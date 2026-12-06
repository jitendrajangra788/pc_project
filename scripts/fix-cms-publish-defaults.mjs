import fs from "fs";
import path from "path";

const root = process.cwd();
const files = [
  "app/api/cms/banners/route.js",
  "app/api/cms/reviews/route.js",
  "app/api/cms/brands/route.js",
  "app/api/cms/product-categories/route.js",
  "app/api/cms/categories/route.js",
  "app/api/cms/faqs/route.js",
  "app/api/cms/attributes/route.js",
  "app/api/cms/sub-services/route.js",
  "app/api/cms/blog/route.js",
  "app/api/cms/services/route.js"
];

for (const rel of files) {
  const p = path.join(root, rel);
  let s = fs.readFileSync(p, "utf8");
  const before = s;
  s = s.replace(/status: body\.status \|\| "DRAFT"/g, 'status: body.status || "PUBLISHED"');
  s = s.replace(
    /body\.status \|\| \(forCreate \? "DRAFT" : "DRAFT"\)/g,
    'body.status || "PUBLISHED"'
  );
  s = s.replace(
    /body\.status \|\| \(forCreate \? "DRAFT" : undefined\)/g,
    'body.status || (forCreate ? "PUBLISHED" : undefined)'
  );
  if (s !== before) {
    fs.writeFileSync(p, s);
    console.log("updated defaults", rel);
  } else {
    console.log("no default change", rel);
  }
}
