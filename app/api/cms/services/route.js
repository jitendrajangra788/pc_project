import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin, slugify, writeAudit } from "@/lib/cms";
import { revalidateCmsServices } from "@/lib/cms-revalidate";
import { serializeService } from "@/lib/services";

const serviceSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2),
  slug: z.string().min(2).optional(),
  shortDescription: z.string().optional(),
  fullDescription: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  startingPrice: z.string().optional().nullable(),
  duration: z.string().optional().nullable(),
  features: z.array(z.string()).optional(),
  flow: z
    .object({
      title: z.string().optional(),
      lead: z.string().optional(),
      brandLabel: z.string().optional(),
      brands: z.array(z.string()).optional(),
      sections: z
        .array(
          z.object({
            title: z.string().optional(),
            items: z.array(
              z.object({
                id: z.string().min(1),
                name: z.string().min(1),
                icon: z.string().optional(),
                image: z.string().optional().nullable(),
                issues: z
                  .array(
                    z.object({
                      id: z.string().optional(),
                      name: z.string().min(1),
                      description: z.string().optional().nullable(),
                      price: z.string().optional().nullable()
                    })
                  )
                  .optional()
              })
            )
          })
        )
        .optional()
    })
    .nullable()
    .optional(),
  available: z.boolean().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  categoryId: z.string().optional().nullable(),
  sortOrder: z.number().int().optional(),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable()
});

function toData(body, { forCreate = false } = {}) {
  const slug = slugify(body.slug || body.name);
  return {
    name: body.name,
    slug,
    shortDescription: body.shortDescription || "",
    fullDescription: body.fullDescription || null,
    imageUrl: body.imageUrl || null,
    startingPrice: body.startingPrice || null,
    duration: body.duration || null,
    featuresJson: JSON.stringify(body.features || []),
    flowJson: body.flow ? JSON.stringify(body.flow) : "",
    available: body.available ?? true,
    status: body.status || (forCreate ? "DRAFT" : undefined),
    categoryId: body.categoryId || null,
    sortOrder: body.sortOrder ?? 0,
    seoTitle: body.seoTitle || null,
    seoDescription: body.seoDescription || null
  };
}

export async function GET(request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") || "").trim();
    const status = searchParams.get("status");

    const rows = await prisma.service.findMany({
      where: {
        AND: [
          q
            ? {
                OR: [
                  { name: { contains: q } },
                  { shortDescription: { contains: q } },
                  { slug: { contains: q } }
                ]
              }
            : {},
          status ? { status } : {}
        ]
      },
      include: { category: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
    });

    return Response.json({ items: rows.map(serializeService) });
  } catch (error) {
    return jsonError(error.message || "Failed to load services", error.status || 500);
  }
}

export async function POST(request) {
  try {
    const session = await requireAdmin();
    const body = serviceSchema.parse(await request.json());
    const created = await prisma.service.create({
      data: toData(body, { forCreate: true }),
      include: { category: true }
    });

    await writeAudit({
      userId: session.user.id,
      action: "service.create",
      entity: "Service",
      entityId: created.id,
      meta: { name: created.name }
    });
    revalidateCmsServices();

    return Response.json({ item: serializeService(created) }, { status: 201 });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid service payload", 400);
    return jsonError(error.message || "Failed to create service", error.status || 500);
  }
}

export async function PUT(request) {
  try {
    const session = await requireAdmin();
    const body = serviceSchema.extend({ id: z.string().min(1) }).parse(await request.json());
    const data = toData(body);
    if (data.status === undefined) delete data.status;

    const updated = await prisma.service.update({
      where: { id: body.id },
      data,
      include: { category: true }
    });

    await writeAudit({
      userId: session.user.id,
      action: "service.update",
      entity: "Service",
      entityId: updated.id,
      meta: { name: updated.name, status: updated.status }
    });
    revalidateCmsServices();

    return Response.json({ item: serializeService(updated) });
  } catch (error) {
    if (error?.name === "ZodError") return jsonError("Invalid service payload", 400);
    return jsonError(error.message || "Failed to update service", error.status || 500);
  }
}

export async function DELETE(request) {
  try {
    const session = await requireAdmin();
    const { searchParams } = new URL(request.url);
    const id = String(searchParams.get("id") || "").trim();
    if (!id) return jsonError("Service id is required", 400);

    const existing = await prisma.service.findUnique({ where: { id } });
    if (!existing) return jsonError("Service not found", 404);

    await prisma.service.delete({ where: { id } });
    await writeAudit({
      userId: session.user.id,
      action: "service.delete",
      entity: "Service",
      entityId: id,
      meta: { name: existing.name }
    });
    revalidateCmsServices();

    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error.message || "Failed to delete service", error.status || 500);
  }
}
