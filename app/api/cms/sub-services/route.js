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

/** Blank package rows left in the editor are dropped instead of failing the whole save. */
const packagesField = z.preprocess(
  (value) =>
    Array.isArray(value)
      ? value.filter((pkg) => pkg && typeof pkg === "object" && String(pkg.name || "").trim())
      : value,
  z.array(packageSchema)
);

const subServiceSchema = z.object({
  id: z.string().optional(),
  serviceId: z.string().min(1, "Choose a parent service"),
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  slug: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  gallery: z.array(z.string()).optional(),
  description: z.string().optional().nullable(),
  price: z.union([z.string(), z.number()]).transform(String).optional().nullable(),
  duration: z.string().optional().nullable(),
  features: z.array(z.string()).optional(),
  packages: packagesField.optional(),
  sortOrder: z.coerce.number().int().optional(),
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

function zodMessage(error, fallback) {
  const issue = error?.issues?.[0];
  if (!issue) return fallback;
  const field = issue.path?.join(".");
  return field ? `${field}: ${issue.message}` : issue.message || fallback;
}

function subServiceError(error, fallback) {
  if (error?.name === "ZodError") return jsonError(zodMessage(error, "Invalid sub service payload"), 400);
  if (error?.code === "P2002") return jsonError("A sub service with this slug already exists.", 409);
  if (error?.code === "P2025") return jsonError("Sub service not found. Refresh the page and try again.", 404);
  if (error?.status) return jsonError(error.message, error.status);
  console.error(fallback, error);
  return jsonError(fallback, 500);
}

/** Typed slug must be free; an auto slug (from service + name) gets a -2, -3… suffix. */
async function resolveSubServiceSlug(body, data, excludeId) {
  const typed = Boolean(body.slug?.trim());
  const base = data.slug || `sub-service-${Date.now().toString(36)}`;
  const taken = async (slug) =>
    Boolean(
      await prisma.subService.findFirst({
        where: { slug, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
        select: { id: true }
      })
    );
  if (!(await taken(base))) return { slug: base };
  if (typed) return { error: `Slug "${base}" is already used by another sub service. Choose a different slug.` };
  for (let n = 2; n < 50; n += 1) {
    const next = `${base}-${n}`;
    if (!(await taken(next))) return { slug: next };
  }
  return { slug: `${base}-${Date.now().toString(36)}` };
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
    const { slug, error: slugError } = await resolveSubServiceSlug(body, data);
    if (slugError) return jsonError(slugError, 409);
    data.slug = slug;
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
    return subServiceError(error, "Failed to create sub service");
  }
}

export async function PUT(request) {
  try {
    const session = await requireAdmin();
    const body = subServiceSchema.extend({ id: z.string().min(1) }).parse(await request.json());
    const parent = await prisma.service.findUnique({ where: { id: body.serviceId } });
    if (!parent) return jsonError("Parent service not found", 400);
    const data = toData(body, { serviceSlug: parent.slug });
    const { slug, error: slugError } = await resolveSubServiceSlug(body, data, body.id);
    if (slugError) return jsonError(slugError, 409);
    data.slug = slug;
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
    return subServiceError(error, "Failed to update sub service");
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
