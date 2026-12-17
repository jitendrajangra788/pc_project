import { prisma } from "./prisma";
import { slugify } from "./cms";

const DEFAULT_BRANDS = [
  { name: "Dell", group: "laptop", sortOrder: 1 },
  { name: "HP", group: "laptop", sortOrder: 2 },
  { name: "Lenovo", group: "laptop", sortOrder: 3 },
  { name: "Apple", group: "laptop", sortOrder: 4 },
  { name: "Asus", group: "laptop", sortOrder: 5 },
  { name: "Acer", group: "laptop", sortOrder: 6 },
  { name: "Custom PC", group: "desktop", sortOrder: 7 },
  { name: "Canon", group: "printer", sortOrder: 8 },
  { name: "Epson", group: "printer", sortOrder: 9 },
  { name: "Brother", group: "printer", sortOrder: 10 },
  { name: "Other", group: "general", sortOrder: 99 }
];

export function serializeBrand(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    logoUrl: row.logoUrl || "",
    group: row.group || "general",
    sortOrder: row.sortOrder || 0,
    status: row.status,
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null
  };
}

/** Seed service/device brands used on the live booking flow when empty (fresh install only). */
export async function ensureDefaultBrands() {
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) return [];

    const count = await prisma.brand.count();
    if (count === 0) {
      const { shouldAutoSeedDemoRows } = await import("./demo-seed");
      if (await shouldAutoSeedDemoRows(prisma)) {
        for (const brand of DEFAULT_BRANDS) {
          const slug = slugify(brand.name) || `brand-${brand.sortOrder}`;
          await prisma.brand.create({
            data: {
              name: brand.name,
              slug,
              group: brand.group,
              sortOrder: brand.sortOrder,
              status: "PUBLISHED"
            }
          });
        }
      }
    }

    return prisma.brand.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
    });
  } catch (error) {
    console.error("brand ensure failed", error);
    return prisma.brand.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }).catch(() => []);
  }
}

/** Published brands for the live Select brand step. */
export async function listPublishedBrands() {
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) return [];
    await ensureDefaultBrands();
    const rows = await prisma.brand.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
    });
    return rows.map(serializeBrand);
  } catch (error) {
    console.error("published brands load failed", error);
    return [];
  }
}

function injectJsonScript(html, id, payload) {
  const tag = `<script type="application/json" id="${id}">${JSON.stringify(payload).replace(/</g, "\\u003c")}</script>`;
  const re = new RegExp(`<script type="application\\/json" id="${id}">[\\s\\S]*?<\\/script>`, "i");
  if (re.test(html)) return html.replace(re, tag);
  if (/<\/body>/i.test(html)) return html.replace(/<\/body>/i, `${tag}\n</body>`);
  return html + tag;
}

export function injectBrandsData(html, brands) {
  if (!html) return html;
  return injectJsonScript(html, "cms-brands-data", Array.isArray(brands) ? brands : []);
}
