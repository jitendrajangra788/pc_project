import { prisma } from "./prisma";
import { parseJson, slugify } from "./cms";

export function serializeProductCategory(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    imageUrl: row.imageUrl || "",
    sortOrder: row.sortOrder || 0,
    status: row.status,
    _count: row._count || undefined,
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null
  };
}

export function serializeProduct(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    sku: row.sku || "",
    shortDescription: row.shortDescription || "",
    imageUrl: row.imageUrl || "",
    price: row.price || "",
    stock: Number(row.stock) || 0,
    sortOrder: row.sortOrder || 0,
    status: row.status,
    categoryId: row.categoryId || null,
    brandId: row.brandId || null,
    category: row.category ? { id: row.category.id, name: row.category.name, slug: row.category.slug } : null,
    brand: row.brand ? { id: row.brand.id, name: row.brand.name, slug: row.brand.slug } : null,
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null
  };
}

export function serializeAttribute(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    values: parseJson(row.valuesJson, []),
    sortOrder: row.sortOrder || 0,
    status: row.status,
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null
  };
}

const DEFAULT_PRODUCT_CATEGORIES = [
  { name: "Laptop Parts", slug: "laptop-parts", sortOrder: 1, imageUrl: "/images/cat-laptop.jpg" },
  { name: "Desktop Parts", slug: "desktop-parts", sortOrder: 2, imageUrl: "/images/cat-pc.jpg" },
  { name: "Printer Supplies", slug: "printer-supplies", sortOrder: 3, imageUrl: "/images/cat-printer.jpg" },
  { name: "Networking", slug: "networking", sortOrder: 4, imageUrl: "/images/cat-wifi.jpg" },
  { name: "CCTV Accessories", slug: "cctv-accessories", sortOrder: 5, imageUrl: "/images/cat-cctv.jpg" }
];

const DEFAULT_ATTRIBUTES = [
  { name: "Capacity", slug: "capacity", values: ["4GB", "8GB", "16GB", "256GB", "512GB", "1TB"], sortOrder: 1 },
  { name: "Condition", slug: "condition", values: ["New", "Refurbished", "Used"], sortOrder: 2 },
  { name: "Warranty", slug: "warranty", values: ["30 days", "90 days", "6 months", "1 year"], sortOrder: 3 },
  { name: "Color", slug: "color", values: ["Black", "Silver", "White"], sortOrder: 4 }
];

const DEFAULT_PRODUCTS = [
  {
    name: "Laptop Screen Replacement",
    slug: "laptop-screen-replacement",
    sku: "LP-SCR-01",
    shortDescription: "OEM-quality laptop panel, fitted at doorstep in Jaipur.",
    imageUrl: "/images/laptop-repair.jpg",
    price: "from ₹2,499",
    stock: 18,
    categorySlug: "laptop-parts",
    brandSlug: "other",
    sortOrder: 1
  },
  {
    name: "Laptop Battery",
    slug: "laptop-battery",
    sku: "LP-BAT-01",
    shortDescription: "Compatible laptop batteries for popular brands.",
    imageUrl: "/images/cat-laptop.jpg",
    price: "from ₹1,799",
    stock: 24,
    categorySlug: "laptop-parts",
    brandSlug: "hp",
    sortOrder: 2
  },
  {
    name: "DDR4 RAM 8GB",
    slug: "ddr4-ram-8gb",
    sku: "DSK-RAM-8",
    shortDescription: "Speed upgrade for slow desktops and laptops.",
    imageUrl: "/images/cat-pc.jpg",
    price: "₹1,299",
    stock: 40,
    categorySlug: "desktop-parts",
    brandSlug: "other",
    sortOrder: 3
  },
  {
    name: "SSD 512GB",
    slug: "ssd-512gb",
    sku: "DSK-SSD-512",
    shortDescription: "Boot and app speed upgrade with data clone.",
    imageUrl: "/images/cat-pc.jpg",
    price: "₹3,499",
    stock: 22,
    categorySlug: "desktop-parts",
    brandSlug: "other",
    sortOrder: 4
  },
  {
    name: "HP Ink Cartridge",
    slug: "hp-ink-cartridge",
    sku: "PRT-HP-INK",
    shortDescription: "Genuine / compatible HP cartridges for home & office.",
    imageUrl: "/images/cat-printer.jpg",
    price: "from ₹799",
    stock: 35,
    categorySlug: "printer-supplies",
    brandSlug: "hp",
    sortOrder: 5
  },
  {
    name: "Wi-Fi Router Setup Kit",
    slug: "wifi-router-setup-kit",
    sku: "NET-RTR-01",
    shortDescription: "Router + on-site configuration for stable home Wi-Fi.",
    imageUrl: "/images/slow-wifi.jpg",
    price: "from ₹1,999",
    stock: 12,
    categorySlug: "networking",
    brandSlug: "other",
    sortOrder: 6
  },
  {
    name: "CCTV Cable Roll 90m",
    slug: "cctv-cable-roll-90m",
    sku: "CCTV-CBL-90",
    shortDescription: "Copper CCTV cable for home and shop installs.",
    imageUrl: "/images/cctv-install.jpg",
    price: "₹1,450",
    stock: 16,
    categorySlug: "cctv-accessories",
    brandSlug: "other",
    sortOrder: 7
  },
  {
    name: "Thermal Paste Tube",
    slug: "thermal-paste-tube",
    sku: "SVC-THP-01",
    shortDescription: "Used during laptop heating service visits.",
    imageUrl: "/images/tech-support.jpg",
    price: "₹199",
    stock: 50,
    categorySlug: "laptop-parts",
    brandSlug: "other",
    sortOrder: 8
  }
];

export async function ensureProductCatalog() {
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) {
      return { categories: [], products: [], attributes: [] };
    }

    if ((await prisma.productCategory.count()) === 0) {
      for (const row of DEFAULT_PRODUCT_CATEGORIES) {
        await prisma.productCategory.create({
          data: { ...row, status: "PUBLISHED" }
        });
      }
    }

    if ((await prisma.attribute.count()) === 0) {
      for (const row of DEFAULT_ATTRIBUTES) {
        await prisma.attribute.create({
          data: {
            name: row.name,
            slug: row.slug,
            valuesJson: JSON.stringify(row.values),
            sortOrder: row.sortOrder,
            status: "PUBLISHED"
          }
        });
      }
    }

    if ((await prisma.product.count()) === 0) {
      const categories = await prisma.productCategory.findMany();
      const brands = await prisma.brand.findMany();
      const catBySlug = new Map(categories.map((row) => [row.slug, row.id]));
      const brandBySlug = new Map(brands.map((row) => [row.slug, row.id]));

      for (const row of DEFAULT_PRODUCTS) {
        await prisma.product.create({
          data: {
            name: row.name,
            slug: row.slug,
            sku: row.sku,
            shortDescription: row.shortDescription,
            imageUrl: row.imageUrl,
            price: row.price,
            stock: row.stock,
            sortOrder: row.sortOrder,
            status: "PUBLISHED",
            categoryId: catBySlug.get(row.categorySlug) || null,
            brandId: brandBySlug.get(row.brandSlug) || null
          }
        });
      }
    }

    const [categories, products, attributes] = await Promise.all([
      prisma.productCategory.findMany({
        include: { _count: { select: { products: true } } },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
      }),
      prisma.product.findMany({
        include: {
          category: { select: { id: true, name: true, slug: true } },
          brand: { select: { id: true, name: true, slug: true } }
        },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
      }),
      prisma.attribute.findMany({
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
      })
    ]);

    return { categories, products, attributes };
  } catch (error) {
    console.error("product catalog ensure failed", error);
    return { categories: [], products: [], attributes: [] };
  }
}

export { slugify };
