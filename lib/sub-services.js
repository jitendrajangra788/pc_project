import { prisma } from "./prisma";
import { parseJson, slugify } from "./cms";
import { FLOW_SEED_CATALOG } from "./flow-catalog";
import { normalizeDiscount } from "./offer-price";

export function normalizePackages(raw, fallbackImageUrl = "") {
  const fallback = String(fallbackImageUrl || "").trim();
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item, index) => {
      if (!item || typeof item !== "object") return null;
      const name = String(item.name || "").trim();
      if (!name) return null;
      const id = String(item.id || name)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || `pkg-${index + 1}`;
      const slugRaw = String(item.slug || "").trim();
      const slug =
        slugRaw
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") || id;
      return {
        id,
        name,
        slug,
        price: String(item.price || "").trim(),
        discount: normalizeDiscount(item.discount),
        duration: String(item.duration || "").trim(),
        description: String(item.description || "").trim(),
        imageUrl: String(item.imageUrl || item.image || fallback || "").trim(),
        badge: String(item.badge || "").trim(),
        rating: String(item.rating || "").trim(),
        reviews: String(item.reviews || item.reviewCount || "").trim(),
        features: Array.isArray(item.features)
          ? item.features.map((f) => String(f || "").trim()).filter(Boolean)
          : String(item.featuresText || "")
              .split("\n")
              .map((f) => f.trim())
              .filter(Boolean),
        brands: Array.isArray(item.brands)
          ? item.brands.map((b) => String(b || "").trim()).filter(Boolean)
          : String(item.brandsText || item.brand || "")
              .split(/[\n,]/)
              .map((b) => b.trim())
              .filter(Boolean),
        seoTitle: String(item.seoTitle || "").trim(),
        seoDescription: String(item.seoDescription || "").trim(),
        h1: String(item.h1 || "").trim(),
        h2: String(item.h2 || "").trim(),
        h3: String(item.h3 || "").trim(),
        canonicalUrl: String(item.canonicalUrl || "").trim(),
        noIndex: Boolean(item.noIndex),
        schemaJson: String(item.schemaJson || "").trim()
      };
    })
    .filter(Boolean);
}

export function serializeSubService(row) {
  return {
    id: row.id,
    serviceId: row.serviceId,
    name: row.name,
    slug: row.slug,
    imageUrl: row.imageUrl || "",
    gallery: parseJson(row.galleryJson, []),
    description: row.description || "",
    price: row.price || "",
    duration: row.duration || "",
    features: parseJson(row.featuresJson, []),
    packages: normalizePackages(parseJson(row.packagesJson, []), row.imageUrl || ""),
    sortOrder: row.sortOrder || 0,
    status: row.status,
    seoTitle: row.seoTitle || "",
    seoDescription: row.seoDescription || "",
    h1: row.h1 || "",
    h2: row.h2 || "",
    h3: row.h3 || "",
    canonicalUrl: row.canonicalUrl || "",
    noIndex: Boolean(row.noIndex),
    schemaJson: row.schemaJson || "",
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null,
    service: row.service
      ? {
          id: row.service.id,
          name: row.service.name,
          slug: row.service.slug
        }
      : null
  };
}

export async function listPublishedSubServices(serviceId) {
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) return [];
    const rows = await prisma.subService.findMany({
      where: {
        status: "PUBLISHED",
        ...(serviceId ? { serviceId } : {})
      },
      include: { service: { select: { id: true, name: true, slug: true } } },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
    });
    return rows.map(serializeSubService);
  } catch (error) {
    console.error("published sub services load failed", error);
    return [];
  }
}

/** Nested packages under Screen (Choose a package step). */
export const DEFAULT_SCREEN_PACKAGES = [
  {
    id: "lines",
    name: "Screen lines & banding repair",
    price: "₹1,999",
    duration: "45–90 mins",
    badge: "Most booked",
    rating: "4.9",
    reviews: "167",
    imageUrl: "/images/tiles/flow-screen.jpg",
    description: "Vertical or horizontal lines on the display",
    features: ["Includes on-site check before any panel work", "Doorstep visit in Jaipur"]
  },
  {
    id: "crack",
    name: "Cracked screen replacement",
    price: "₹2,999",
    duration: "60–120 mins",
    rating: "4.7",
    reviews: "214",
    imageUrl: "/images/tiles/flow-screen.jpg",
    description: "Broken glass or LCD replaced with a model-matched panel",
    features: ["Genuine-fit panel options", "Data stays safe during swap"]
  },
  {
    id: "dim",
    name: "Dim or flickering display repair",
    price: "₹1,499",
    duration: "45–90 mins",
    rating: "4.7",
    reviews: "72",
    imageUrl: "/images/tiles/flow-screen.jpg",
    description: "Backlight, flicker or low brightness fixed after diagnosis",
    features: ["On-site diagnosis first", "Parts only if you approve"]
  },
  {
    id: "blank",
    name: "No display / black screen check",
    price: "₹999",
    duration: "45–90 mins",
    rating: "4.7",
    reviews: "48",
    imageUrl: "/images/tiles/flow-screen.jpg",
    description: "Blank screen isolated to panel or board first",
    features: ["Clear quote after check", "No advance payment"]
  }
];

export const DEFAULT_BATTERY_PACKAGES = [
  {
    id: "not-charge",
    name: "Laptop not charging",
    price: "₹799",
    duration: "45–90 mins",
    badge: "Most booked",
    rating: "4.8",
    reviews: "190",
    imageUrl: "/images/tiles/flow-battery.jpg",
    description: "Won’t charge or charge drops mid-use",
    features: ["Port, board and adapter tested before parts", "Doorstep visit in Jaipur"]
  },
  {
    id: "drain",
    name: "Battery draining fast",
    price: "₹1,499",
    duration: "45–90 mins",
    rating: "4.7",
    reviews: "142",
    imageUrl: "/images/tiles/flow-battery.jpg",
    description: "Health test first, then service or replacement",
    features: ["Backup time restored", "Quote before parts"]
  },
  {
    id: "swollen",
    name: "Swollen battery replacement",
    price: "₹1,999",
    duration: "45–90 mins",
    rating: "4.8",
    reviews: "88",
    imageUrl: "/images/tiles/flow-battery.jpg",
    description: "Unsafe puffy battery removed carefully",
    features: ["Safe removal", "Quality cell fitted"]
  },
  {
    id: "replace",
    name: "Battery replacement service",
    price: "₹1,799",
    duration: "45–90 mins",
    rating: "4.7",
    reviews: "120",
    imageUrl: "/images/tiles/flow-battery.jpg",
    description: "Fresh battery fitted with capacity check",
    features: ["Runtime restored", "Doorstep fitting"]
  }
];

export function packagesForSubName(name, serviceName = "") {
  const tileName = String(name || "").trim().toLowerCase();
  const serviceKey = String(serviceName || "").trim();
  if (serviceKey && FLOW_SEED_CATALOG[serviceKey]) {
    const tile = (FLOW_SEED_CATALOG[serviceKey].tiles || []).find(
      (item) => String(item.name || "").trim().toLowerCase() === tileName
    );
    if (tile?.packages?.length) return normalizePackages(tile.packages, tile.imageUrl || "");
  }
  for (const catalog of Object.values(FLOW_SEED_CATALOG)) {
    const tile = (catalog.tiles || []).find(
      (item) => String(item.name || "").trim().toLowerCase() === tileName
    );
    if (tile?.packages?.length) return normalizePackages(tile.packages, tile.imageUrl || "");
  }
  if (tileName.includes("screen")) return DEFAULT_SCREEN_PACKAGES;
  if (tileName.includes("battery")) return DEFAULT_BATTERY_PACKAGES;
  return [];
}

/** Photo-tile packages that match the public booking flow (js/main.js). */
export const DEFAULT_SERVICE_PACKAGES = {
  "Laptop Services": [
    { name: "Screen", imageUrl: "/images/tiles/flow-screen.jpg", price: "₹1,999", packages: DEFAULT_SCREEN_PACKAGES },
    { name: "Battery", imageUrl: "/images/tiles/flow-battery.jpg", price: "₹1,499", packages: DEFAULT_BATTERY_PACKAGES },
    { name: "Heating", imageUrl: "/images/tiles/flow-heating.jpg", price: "₹699" },
    { name: "Keyboard", imageUrl: "/images/tiles/flow-keyboard.jpg", price: "₹1,299" },
    { name: "Charging", imageUrl: "/images/tiles/flow-charging.jpg", price: "₹799" },
    { name: "Slow PC", imageUrl: "/images/tiles/flow-performance.jpg", price: "₹599" }
  ],
  "Apple Services": [
    { name: "Screen", imageUrl: "/images/tiles/flow-screen.jpg", price: "₹1,999", packages: DEFAULT_SCREEN_PACKAGES },
    { name: "Battery", imageUrl: "/images/tiles/flow-battery.jpg", price: "₹1,499", packages: DEFAULT_BATTERY_PACKAGES },
    { name: "Heating", imageUrl: "/images/tiles/flow-heating.jpg", price: "₹699" },
    { name: "Keyboard", imageUrl: "/images/tiles/flow-keyboard.jpg", price: "₹1,299" },
    { name: "Ports", imageUrl: "/images/tiles/flow-ports.jpg", price: "₹699" },
    { name: "Software", imageUrl: "/images/tiles/flow-software.jpg", price: "₹499" }
  ],
  "Computer Services": [
    { name: "Slow PC", imageUrl: "/images/tiles/flow-performance.jpg", price: "₹599" },
    { name: "Software", imageUrl: "/images/tiles/flow-software.jpg", price: "₹499" },
    { name: "Heating", imageUrl: "/images/tiles/flow-heating.jpg", price: "₹699" },
    { name: "Ports", imageUrl: "/images/tiles/flow-ports.jpg", price: "₹699" },
    { name: "Audio", imageUrl: "/images/tiles/flow-audio.jpg", price: "₹599" },
    { name: "Other", imageUrl: "/images/tiles/flow-other.jpg", price: "₹499" }
  ],
  "CCTV Services": [
    { name: "New install", imageUrl: "/images/tiles/flow-install.jpg", price: "₹1,999" },
    { name: "Phone viewing", imageUrl: "/images/tiles/flow-viewing.jpg", price: "₹699" },
    { name: "Repair", imageUrl: "/images/tiles/flow-cctv-repair.jpg", price: "₹799" },
    { name: "Wiring", imageUrl: "/images/tiles/flow-wiring.jpg", price: "₹699" },
    { name: "Add camera", imageUrl: "/images/tiles/flow-add-camera.jpg", price: "₹1,499" },
    { name: "AMC check", imageUrl: "/images/tiles/flow-cctv-amc.jpg", price: "₹1,999" }
  ],
  "Custom PC Build": [
    { name: "Gaming PC", imageUrl: "/images/tiles/flow-gaming.jpg", price: "₹4,999" },
    { name: "Office PC", imageUrl: "/images/tiles/flow-software.jpg", price: "₹2,999" },
    { name: "Editing PC", imageUrl: "/images/tiles/flow-performance.jpg", price: "₹5,999" },
    { name: "Upgrade", imageUrl: "/images/tiles/flow-ports.jpg", price: "₹1,499" },
    { name: "Assemble", imageUrl: "/images/tiles/flow-build.jpg", price: "₹999" },
    { name: "Advice", imageUrl: "/images/tiles/flow-other.jpg", price: "₹299" }
  ],
  "Printer Services": [
    { name: "Setup", imageUrl: "/images/tiles/flow-print.jpg", price: "₹399" },
    { name: "Print quality", imageUrl: "/images/tiles/flow-print.jpg", price: "₹499" },
    { name: "Paper jam", imageUrl: "/images/tiles/flow-jam.jpg", price: "₹399" },
    { name: "Ink / toner", imageUrl: "/images/tiles/flow-ink.jpg", price: "₹349" },
    { name: "Error", imageUrl: "/images/tiles/flow-printer-error.jpg", price: "₹399" },
    { name: "Service", imageUrl: "/images/tiles/flow-amc.jpg", price: "₹599" }
  ],
  "Wifi Services": [
    { name: "Slow Wi-Fi", imageUrl: "/images/tiles/flow-wifi.jpg", price: "₹499" },
    { name: "Router setup", imageUrl: "/images/tiles/flow-router-setup.jpg", price: "₹399" },
    { name: "Extend", imageUrl: "/images/tiles/flow-extend.jpg", price: "₹799" },
    { name: "Devices", imageUrl: "/images/tiles/flow-ports.jpg", price: "₹399" },
    { name: "Security", imageUrl: "/images/tiles/flow-secure.jpg", price: "₹299" },
    { name: "Repair", imageUrl: "/images/tiles/flow-wifi-repair.jpg", price: "₹499" }
  ],
  "AMC Services": [
    { name: "Home AMC", imageUrl: "/images/tiles/flow-amc.jpg", price: "₹2,499" },
    { name: "Office AMC", imageUrl: "/images/tiles/flow-office-amc.jpg", price: "₹3,999" },
    { name: "Laptop AMC", imageUrl: "/images/tiles/flow-laptop-amc.jpg", price: "₹1,999" },
    { name: "Printer AMC", imageUrl: "/images/tiles/flow-print.jpg", price: "₹1,499" },
    { name: "CCTV AMC", imageUrl: "/images/tiles/flow-cctv-amc.jpg", price: "₹2,999" },
    { name: "Custom plan", imageUrl: "/images/tiles/flow-amc.jpg", price: "₹999" }
  ]
};

/** Fill Sub Services with photo packages when the table is empty. */
export async function ensureSubServicesFromServices() {
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) return [];

    const existingCount = await prisma.subService.count();
    if (existingCount > 0) {
      return prisma.subService.findMany({
        include: { service: { select: { id: true, name: true, slug: true } } },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
      });
    }

    const { shouldAutoSeedDemoRows } = await import("./demo-seed");
    if (!(await shouldAutoSeedDemoRows(prisma))) {
      return [];
    }

    const services = await prisma.service.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
    });

    for (const service of services) {
      const packages = DEFAULT_SERVICE_PACKAGES[service.name] || [
        {
          name: service.name,
          imageUrl: service.imageUrl || "/images/laptop-repair.jpg",
          price: service.startingPrice || ""
        }
      ];

      for (let index = 0; index < packages.length; index += 1) {
        const pack = packages[index];
        const name = pack.name;
        const baseSlug = slugify(`${service.slug}-${name}`) || `${service.slug}-item-${index + 1}`;
        let slug = baseSlug;
        let attempt = 1;
        while (await prisma.subService.findUnique({ where: { slug } })) {
          attempt += 1;
          slug = `${baseSlug}-${attempt}`;
        }
        const nested = normalizePackages(pack.packages || packagesForSubName(name));
        await prisma.subService.create({
          data: {
            serviceId: service.id,
            name,
            slug,
            imageUrl: pack.imageUrl || service.imageUrl || null,
            description: `${name} package for ${service.name}`,
            price: pack.price || service.startingPrice || null,
            duration: service.duration || null,
            featuresJson: JSON.stringify([name]),
            packagesJson: JSON.stringify(nested),
            sortOrder: index + 1,
            status: "PUBLISHED",
            seoTitle: `${name} | ${service.name}`,
            seoDescription: `${name} doorstep service with ${service.name}`
          }
        });
      }
    }

    return prisma.subService.findMany({
      include: { service: { select: { id: true, name: true, slug: true } } },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
    });
  } catch (error) {
    console.error("sub service seed failed", error);
    return prisma.subService
      .findMany({
        include: { service: { select: { id: true, name: true, slug: true } } },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
      })
      .catch(() => []);
  }
}

/** Backfill nested packages + missing package/category images. */
export async function ensureNestedPackagesOnSubServices() {
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) return { updated: 0 };
    const rows = await prisma.subService.findMany({
      select: {
        id: true,
        name: true,
        imageUrl: true,
        packagesJson: true,
        service: { select: { name: true } }
      }
    });
    let updated = 0;
    for (const row of rows) {
      const catalogDefaults = packagesForSubName(row.name, row.service?.name || "");
      const existing = normalizePackages(parseJson(row.packagesJson, []), row.imageUrl || "");
      const parentImage =
        row.imageUrl ||
        catalogDefaults.find((pkg) => pkg.imageUrl)?.imageUrl ||
        "";
      let nextPackages = existing.length ? existing : catalogDefaults;
      if (!nextPackages.length) continue;

      let changed = !existing.length && catalogDefaults.length > 0;
      nextPackages = nextPackages.map((pkg, index) => {
        const seed = catalogDefaults[index];
        const imageUrl = pkg.imageUrl || seed?.imageUrl || parentImage || "";
        if (imageUrl && imageUrl !== pkg.imageUrl) {
          changed = true;
          return { ...pkg, imageUrl };
        }
        return pkg;
      });

      if (!changed) continue;
      await prisma.subService.update({
        where: { id: row.id },
        data: { packagesJson: JSON.stringify(nextPackages) }
      });
      updated += 1;
    }
    return { updated };
  } catch (error) {
    console.error("nested package backfill failed", error);
    return { updated: 0, error: error.message };
  }
}

/**
 * Sync Service brand/flow fields + Category tiles + Sub-service packages from seed catalogue.
 * Safe to re-run: fills missing tiles/packages and brand settings without wiping admin edits
 * when packages already exist.
 */
export async function ensureCmsFlowCatalog() {
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) {
      return { services: 0, tiles: 0, packages: 0 };
    }

    let servicesUpdated = 0;
    let tilesCreated = 0;
    let packagesUpdated = 0;

    const services = await prisma.service.findMany({
      include: { subServices: true }
    });

    for (const service of services) {
      const catalog = FLOW_SEED_CATALOG[service.name];
      if (!catalog) continue;

      const needsBrandMeta =
        !service.brandLabel ||
        !String(service.brandGroupsJson || "").replace(/\[\]/, "").trim() ||
        (!String(service.choiceOptionsJson || "").replace(/\[\]/, "").trim() &&
          Array.isArray(catalog.choiceOptions) &&
          catalog.choiceOptions.length);

      if (needsBrandMeta || !service.flowTitle) {
        await prisma.service.update({
          where: { id: service.id },
          data: {
            flowTitle: service.flowTitle || catalog.flowTitle || null,
            flowLead: service.flowLead || catalog.flowLead || null,
            brandLabel: service.brandLabel || catalog.brandLabel || null,
            brandGroupsJson:
              parseJson(service.brandGroupsJson, []).length > 0
                ? service.brandGroupsJson
                : JSON.stringify(catalog.brandGroups || []),
            choiceOptionsJson:
              parseJson(service.choiceOptionsJson, []).length > 0
                ? service.choiceOptionsJson
                : JSON.stringify(catalog.choiceOptions || [])
          }
        });
        servicesUpdated += 1;
      }

      const byName = new Map(
        (service.subServices || []).map((row) => [String(row.name || "").trim().toLowerCase(), row])
      );

      // Only seed missing tile names when this service has zero categories yet.
      // Never recreate tiles an admin already deleted.
      const allowCreateMissingTiles = (service.subServices || []).length === 0;

      for (let index = 0; index < (catalog.tiles || []).length; index += 1) {
        const tile = catalog.tiles[index];
        const key = String(tile.name || "").trim().toLowerCase();
        let row = byName.get(key);
        const nested = normalizePackages(tile.packages || []);

        if (!row) {
          if (!allowCreateMissingTiles) continue;
          const baseSlug = slugify(`${service.slug}-${tile.name}`) || `${service.slug}-item-${index + 1}`;
          let slug = baseSlug;
          let attempt = 1;
          while (await prisma.subService.findUnique({ where: { slug } })) {
            attempt += 1;
            slug = `${baseSlug}-${attempt}`;
          }
          row = await prisma.subService.create({
            data: {
              serviceId: service.id,
              name: tile.name,
              slug,
              imageUrl: tile.imageUrl || null,
              description: `${tile.name} for ${service.name}`,
              price: tile.price || null,
              featuresJson: JSON.stringify([tile.name]),
              packagesJson: JSON.stringify(nested),
              sortOrder: index + 1,
              status: "PUBLISHED",
              seoTitle: `${tile.name} | ${service.name}`,
              seoDescription: `${tile.name} doorstep service with ${service.name}`
            }
          });
          tilesCreated += 1;
          packagesUpdated += nested.length ? 1 : 0;
          continue;
        }

        const parentImage = row.imageUrl || tile.imageUrl || "";
        const existing = normalizePackages(parseJson(row.packagesJson, []), parentImage);
        const data = {};
        if (!row.imageUrl && tile.imageUrl) {
          data.imageUrl = tile.imageUrl;
        }

        if (!existing.length && nested.length) {
          data.packagesJson = JSON.stringify(
            normalizePackages(nested, data.imageUrl || parentImage || tile.imageUrl || "")
          );
        } else if (existing.length) {
          let packagesChanged = false;
          const filled = existing.map((pkg, index) => {
            const seed = nested[index];
            const imageUrl = pkg.imageUrl || seed?.imageUrl || tile.imageUrl || parentImage || "";
            if (imageUrl && imageUrl !== pkg.imageUrl) {
              packagesChanged = true;
              return { ...pkg, imageUrl };
            }
            return pkg;
          });
          if (packagesChanged) data.packagesJson = JSON.stringify(filled);
        }

        if (Object.keys(data).length) {
          await prisma.subService.update({ where: { id: row.id }, data });
          if (data.packagesJson) packagesUpdated += 1;
        }
      }
    }

    const nested = await ensureNestedPackagesOnSubServices();
    return {
      services: servicesUpdated,
      tiles: tilesCreated,
      packages: packagesUpdated + (nested.updated || 0)
    };
  } catch (error) {
    console.error("cms flow catalog sync failed", error);
    return { services: 0, tiles: 0, packages: 0, error: error.message };
  }
}
