import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, slugify, writeAudit } from "@/lib/cms";
import { revalidateCmsSubServices } from "@/lib/cms-revalidate";
import { normalizePackages, serializeSubService } from "@/lib/sub-services";

const packageSchema = z.object({
  id: z.string().optional().nullable(),
  name: z.string().min(1),
  slug: z.string().optional().nullable(),
  price: z.string().optional().nullable(),
  discount: z.union([z.number(), z.string()]).optional().nullable(),
  duration: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  badge: z.string().optional().nullable(),
  rating: z.string().optional().nullable(),
  reviews: z.string().optional().nullable(),
  features: z.array(z.string()).optional(),
  featuresText: z.string().optional().nullable(),
  brands: z.array(z.string()).optional(),
  brandsText: z.string().optional().nullable(),
  brand: z.string().optional().nullable(),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
  h1: z.string().optional().nullable(),
  h2: z.string().optional().nullable(),
  h3: z.string().optional().nullable(),
  canonicalUrl: z.string().optional().nullable(),
  noIndex: z.boolean().optional(),
  schemaJson: z.string().optional().nullable()
});

const subServiceSchema = z.object({
  id: z.string().optional(),
  serviceId: z.string().min(1),
  name: z.string().min(2),
  slug: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  gallery: z.array(z.string()).optional(),
  description: z.string().optional().nullable(),
  price: z.string().optional().nullable(),
  duration: z.string().optional().nullable(),
  features: z.array(z.string()).optional(),
  packages: z.array(packageSchema).optional(),
  sortOrder: z.number().int().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
  h1: z.string().optional().nullable(),
  h2: z.string().optional().nullable(),
  h3: z.string().optional().nullable(),
  canonicalUrl: z.string().optional().nullable(),
  noIndex: z.boolean().optional(),
  schemaJson: z.string().optional().nullable()
});

function toData(body, { forCreate = false, serviceSlug = "" } = {}) {
  const baseSlug = body.slug?.trim()
    ? slugify(body.slug)
    : slugify([serviceSlug, body.name].filter(Boolean).join("-") || body.name);
  return {
    serviceId: body.serviceId,
    name: body.name.trim(),
    slug: baseSlug,
    imageUrl: body.imageUrl?.trim() || null,
    galleryJson: JSON.stringify(body.gallery || []),
    description: body.description?.trim() || "",
    price: body.price?.trim() || null,
    duration: body.duration?.trim() || null,
    featuresJson: JSON.stringify(body.features || []),
    packagesJson: JSON.stringify(
      normalizePackages(body.packages || [], body.imageUrl?.trim() || "")
    ),
    sortOrder: body.sortOrder ?? 0,
    status: body.status || "PUBLISHED",
    seoTitle: body.seoTitle?.trim() || null,
    seoDescription: body.seoDescription?.trim() || null,
    h1: body.h1?.trim() || null,
    h2: body.h2?.trim() || null,
    h3: body.h3?.trim() || null,
    canonicalUrl: body.canonicalUrl?.trim() || null,
    noIndex: Boolean(body.noIndex),
    schemaJson: body.schemaJson?.trim() || null
  };
}

const includeService = {
  service: { select: { id: true, name: true, slug: true } }
};

export async function GET(request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const q = String(searchParams.get("q") || "").trim();
    const serviceId = String(searchParams.get("serviceId") || "").trim();
    const status = searchParams.get("status");
    const rows = await prisma.subService.findMany({
      where: {
        AND: [
          serviceId ? { serviceId } : {},
          status ? { status } : {},
          q
            ? {
                OR: [
                  { name: { contains: q } },
                  { slug: { contains: q } },
                  { description: { contains: q } }
                ]
              }
            : {}
        ]
      },
      include: includeService,
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
    });
    return Response.json({ items: rows.map(serializeSubService) });
  } catch (error) {
    return jsonError(error.message || "Failed to load sub services", error.status || 500);
  }
}

export async function POST(request) {
  try {
    const session = await requireAdmin();
    const body = subServiceSchema.parse(await request.json());
    const parent = await prisma.service.findUnique({ where: { id: body.serviceId } });
    if (!parent) return jsonError("Parent service not found", 400);
    const data = toData(body, { forCreate: true, serviceSlug: parent.slug });
    const clash = await prisma.subService.findUnique({ where: { slug: data.slug } });
    if (clash) return jsonError("A sub service with this slug already exists", 400);
    const created = await prisma.subService.create({
      data,
      include: includeService
    });
    await writeAudit({
      userId: session.user.id,
      action: "subService.create",
      entity: "SubService",
      entityId: created.id
    });
    revalidateCmsSubServices();
    return Response.json({ item: serializeSubService(created) }, { status: 201 });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid sub service payload", 400);
    return jsonError(error.message || "Failed to create sub service", error.status || 500);
  }
}

export async function PUT(request) {
  try {
    const session = await requireAdmin();
    const body = subServiceSchema.extend({ id: z.string().min(1) }).parse(await request.json());
    const parent = await prisma.service.findUnique({ where: { id: body.serviceId } });
    if (!parent) return jsonError("Parent service not found", 400);
    const data = toData(body, { serviceSlug: parent.slug });
    const clash = await prisma.subService.findFirst({
      where: { slug: data.slug, NOT: { id: body.id } }
    });
    if (clash) return jsonError("A sub service with this slug already exists", 400);
    const updated = await prisma.subService.update({
      where: { id: body.id },
      data,
      include: includeService
    });
    await writeAudit({
      userId: session.user.id,
      action: "subService.update",
      entity: "SubService",
      entityId: updated.id
    });
    revalidateCmsSubServices();
    return Response.json({ item: serializeSubService(updated) });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid sub service payload", 400);
    return jsonError(error.message || "Failed to update sub service", error.status || 500);
  }
}

export async function DELETE(request) {
  try {
    const session = await requireAdmin();
    const id = String(new URL(request.url).searchParams.get("id") || "").trim();
    if (!id) return jsonError("Sub service id is required", 400);
    const existing = await prisma.subService.findUnique({ where: { id } });
    if (!existing) return jsonError("Sub service not found", 404);
    await prisma.subService.delete({ where: { id } });
    await writeAudit({
      userId: session.user.id,
      action: "subService.delete",
      entity: "SubService",
      entityId: id
    });
    revalidateCmsSubServices();
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error.message || "Failed to delete sub service", error.status || 500);
  }
}
