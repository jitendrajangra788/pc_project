import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, slugify, writeAudit } from "@/lib/cms";
import { DEFAULT_SERVICE_PACKAGES, normalizePackages, packagesForSubName } from "@/lib/sub-services";
import { revalidateCmsCategories, revalidateCmsSubServices, revalidateCmsServices } from "@/lib/cms-revalidate";

const CATEGORY_LABELS = {
  apple: "MacBook Repair",
  laptop: "Laptop Repair",
  cctv: "CCTV Install",
  "custom-pc": "Custom PC Build",
  computer: "Computer",
  printer: "Printer",
  wifi: "Wi-Fi",
  amc: "AMC"
};

/** One-shot: restore photo-tile packages + category labels (old good homepage UX). */
export async function POST(request) {
  try {
    const session = await requireAdmin();
    const body = await request.json().catch(() => ({}));
    // Destructive wipe — require explicit confirm token so this cannot be hit accidentally.
    if (String(body?.confirm || "") !== "RESTORE_PACKAGES") {
      return jsonError(
        'Pass { "confirm": "RESTORE_PACKAGES" } to wipe and reseed all sub-services.',
        400
      );
    }

    const cats = await prisma.category.findMany();
    for (const cat of cats) {
      const pickerLabel = CATEGORY_LABELS[cat.slug] || cat.name;
      await prisma.category.update({
        where: { id: cat.id },
        data: {
          pickerLabel,
          showInAll: true,
          status: "PUBLISHED"
        }
      });
    }

    const services = await prisma.service.findMany();
    await prisma.subService.deleteMany({});

    let created = 0;
    for (const service of services) {
      const packages = DEFAULT_SERVICE_PACKAGES[service.name] || [
        {
          name: service.name,
          imageUrl: service.imageUrl || "/images/laptop-repair.jpg",
          price: ""
        }
      ];

      for (let index = 0; index < packages.length; index += 1) {
        const pack = packages[index];
        const slug =
          slugify(`${service.slug}-${pack.name}`) || `${service.slug}-item-${index + 1}`;
        const nested = normalizePackages(pack.packages || packagesForSubName(pack.name));
        await prisma.subService.create({
          data: {
            serviceId: service.id,
            name: pack.name,
            slug,
            imageUrl: pack.imageUrl,
            description: `${pack.name} package for ${service.name}`,
            price: pack.price || null,
            featuresJson: JSON.stringify([pack.name]),
            packagesJson: JSON.stringify(nested),
            sortOrder: index + 1,
            status: "PUBLISHED",
            seoTitle: `${pack.name} | ${service.name}`,
            seoDescription: `${pack.name} doorstep service with ${service.name}`
          }
        });
        created += 1;
      }
    }

    await writeAudit({
      userId: session.user.id,
      action: "cms.restore-packages",
      entity: "SubService",
      meta: { created, categories: cats.length }
    });

    revalidateCmsCategories();
    revalidateCmsServices();
    revalidateCmsSubServices();

    return Response.json({
      ok: true,
      created,
      categories: cats.length,
      message: "Restored Screen/Battery-style photo packages for all services."
    });
  } catch (error) {
    return jsonError(error.message || "Restore failed", error.status || 500);
  }
}
