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

function shortNameFromFeature(feature, fallback) {
  const text = String(feature || "").trim();
  if (!text) return fallback;
  if (text.length <= 56) return text;
  const cut = text.slice(0, 56);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 20 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

/** Fill Sub Services from live Service features when the table is empty. */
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
      const features = parseJson(service.featuresJson, []).filter(Boolean);
      const rows =
        features.length > 0
          ? features
          : [service.shortDescription || `${service.name} doorstep visit`];

      for (let index = 0; index < rows.length; index += 1) {
        const feature = String(rows[index] || "").trim();
        const name = shortNameFromFeature(feature, `${service.name} option ${index + 1}`);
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
            imageUrl: service.imageUrl || null,
            description: feature || service.shortDescription || "",
            price: service.startingPrice || null,
            duration: service.duration || null,
            featuresJson: JSON.stringify(feature ? [feature] : []),
            sortOrder: index + 1,
            status: "PUBLISHED",
            seoTitle: `${name} | ${service.name}`,
            seoDescription: feature || service.shortDescription || service.name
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
