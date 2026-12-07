import { prisma } from "./prisma";
import { parseJson, slugify } from "./cms";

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
    sortOrder: row.sortOrder || 0,
    status: row.status,
    seoTitle: row.seoTitle || "",
    seoDescription: row.seoDescription || "",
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

/** Photo-tile packages that match the public booking flow (js/main.js). */
export const DEFAULT_SERVICE_PACKAGES = {
  "Laptop Services": [
    { name: "Screen", imageUrl: "/images/tiles/flow-screen.jpg", price: "₹1,999" },
    { name: "Battery", imageUrl: "/images/tiles/flow-battery.jpg", price: "₹1,499" },
    { name: "Heating", imageUrl: "/images/tiles/flow-heating.jpg", price: "₹699" },
    { name: "Keyboard", imageUrl: "/images/tiles/flow-keyboard.jpg", price: "₹1,299" },
    { name: "Charging", imageUrl: "/images/tiles/flow-charging.jpg", price: "₹799" },
    { name: "Slow PC", imageUrl: "/images/tiles/flow-performance.jpg", price: "₹599" }
  ],
  "Apple Services": [
    { name: "Screen", imageUrl: "/images/tiles/flow-screen.jpg", price: "₹1,999" },
    { name: "Battery", imageUrl: "/images/tiles/flow-battery.jpg", price: "₹1,499" },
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
