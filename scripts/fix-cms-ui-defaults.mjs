import fs from "fs";
import path from "path";

const files = [
  "components/BlogManager.js",
  "components/BannersManager.js",
  "components/ServiceForm.js",
  "components/ServicesDesk.js",
  "components/SubServicesDesk.js",
  "components/ReviewsManager.js",
  "components/AttributesManager.js",
  "components/ProductCategoriesManager.js",
  "components/BrandsManager.js",
  "components/SubServiceForm.js",
  "components/ServicesManager.js",
  "components/FaqsManager.js",
  "components/CategoriesManager.js"
];

for (const rel of files) {
  const p = path.join(process.cwd(), rel);
  let s = fs.readFileSync(p, "utf8");
  const before = s;
  // Only flip blank-form status defaults, not homepage draft workflow.
  s = s.replace(/status:\s*"DRAFT"/g, 'status: "PUBLISHED"');
  if (s !== before) {
    fs.writeFileSync(p, s);
    console.log("ui default", rel);
  }
}
